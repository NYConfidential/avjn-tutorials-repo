/**
 * The themes kept in the database, which every device shows, and the one of them marked "G": the default for a device
 * that hasn't picked colors of its own. Anyone can read them from the API; only the owner, signed in with GitHub, can
 * change them, through the site's own /api routes (api/src/functions/themes.js). A copy is kept in this device's
 * storage, so the list and the default are there while the API sleeps or is out of reach.
 */
import { API_URL } from "../../app/data/api";
import { readStored, store } from "../../app/storage";
import type { AppStore } from "../../app/store";
import { COLOR_KEYS, colorChanged, colorsApplied } from "../../features/settings/fontSettingsSlice";
import { joinParts, splitParts } from "./themes";

const CACHE_KEY = "shared-themes";
const CHOICE_KEY = "theme-choice";
/** Waking the free web app and database can take over a minute. */
const TIMEOUT_MS = 120_000;

export const SIGN_IN_URL = "/.auth/login/github?post_login_redirect_uri=%2F";

export interface SharedTheme {
    id: number;
    name: string;
    /** The heading colors, as headColor.ts stores them. */
    value: string;
}

export interface Shared {
    themes: SharedTheme[];
    /** The id of the theme marked "G", if any. */
    global: number | null;
}

/** A theme as the API sends and takes it. */
interface ThemeDto {
    id?: number;
    name: string;
    scheme: string | null;
    part: string;
    kind: "solid" | "linear" | "radial";
    angle: number;
    radialStart: string;
    radialSize: number;
    strength: number;
    fade: number;
    saturation: number;
    colors: string[];
}

/** What GET /api/themes answers. `current` is whatever the app last put there. */
interface Answer {
    themes?: ThemeDto[];
    current?: Record<string, unknown> | null;
}

const PLACES = { left: "", middle: "m", right: "r" } as const;

export function toDto(name: string, value: string): ThemeDto {
    const { kind, angle, colors, strength, fade, vivid = 50, place = "", size = 50 } = splitParts(value);
    const radialStart = place === "m" ? "middle" : place === "r" ? "right" : "left";

    return {
        name,
        scheme: null,
        part: "headers",
        kind,
        angle,
        radialStart,
        radialSize: Math.min(90, Math.max(10, size)),
        strength,
        fade,
        saturation: vivid,
        colors,
    };
}

export function toValue({ radialStart, radialSize, saturation, ...theme }: ThemeDto): string {
    return joinParts({
        ...theme,
        vivid: saturation,
        place: PLACES[radialStart as keyof typeof PLACES] ?? "",
        size: radialSize,
    });
}

export function cached(): Shared {
    try {
        const kept = JSON.parse(readStored(CACHE_KEY) ?? "null") as Shared | null;

        if (Array.isArray(kept?.themes)) {
            return kept;
        }
    } catch {
        // A damaged copy is read again from the API.
    }

    return { themes: [], global: null };
}

function keep(shared: Shared): Shared {
    store(CACHE_KEY, JSON.stringify(shared));
    return shared;
}

async function ask(): Promise<Answer> {
    const response = await fetch(`${API_URL}/themes`, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });

    if (!response.ok) {
        throw new Error(`The API answered HTTP ${response.status} for themes`);
    }

    return (await response.json()) as Answer;
}

/** The themes as the database has them now, or this device's copy where the API can't say. */
export async function loadShared(): Promise<Shared> {
    try {
        const { themes, current } = await ask();

        if (!Array.isArray(themes)) {
            return cached();
        }

        const id = current?.globalThemeId;

        return keep({
            themes: themes.map((theme) => ({ id: theme.id!, name: theme.name, value: toValue(theme) })),
            global: themes.some((theme) => theme.id === id) ? (id as number) : null,
        });
    } catch {
        return cached();
    }
}

/** A change the site refused; `status` is 401 where nobody is signed in. */
export class SaveError extends Error {
    status: number;

    constructor(status: number) {
        super(`The site answered HTTP ${status}`);
        this.status = status;
    }
}

async function send(method: "POST" | "PUT" | "DELETE", path: string, body?: unknown): Promise<Response> {
    const response = await fetch(`/api/themes${path}`, {
        method,
        signal: AbortSignal.timeout(TIMEOUT_MS),
        ...(body !== undefined && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });

    if (!response.ok) {
        throw new SaveError(response.status);
    }

    return response;
}

export async function saveShared(name: string, value: string): Promise<SharedTheme> {
    const theme = (await (await send("POST", "", toDto(name, value))).json()) as ThemeDto;
    const saved = { id: theme.id!, name: theme.name, value: toValue(theme) };
    const shared = cached();
    keep({ ...shared, themes: [...shared.themes, saved] });
    return saved;
}

export async function deleteShared(id: number): Promise<void> {
    await send("DELETE", `/${id}`);
    const { themes, global } = cached();
    keep({ themes: themes.filter((theme) => theme.id !== id), global: global === id ? null : global });
}

/** Marks a theme "G". The mark is kept in the API's "current look", beside whatever else is there. */
export async function markGlobal(id: number): Promise<void> {
    const { current } = await ask();
    await send("PUT", "/current", { ...current, globalThemeId: id });
    keep({ ...cached(), global: id });
}

/** The "G" theme's heading colors, as this device last read them. */
export function globalValue(): string | undefined {
    const { themes, global } = cached();
    return themes.find((theme) => theme.id === global)?.value;
}

/**
 * Called as heading colors are applied: the "G" theme's own make this device follow it, other new ones make the colors
 * its own.
 */
export function rememberChoice(headColor: string, headDark: string, changed: boolean) {
    const value = globalValue();

    if (value && headColor === value && (headDark === value || headDark === "auto")) {
        chooseColors("global");
    } else if (changed) {
        chooseColors("local");
    }
}

/** Whether this device's colors follow the "G" theme ("global") or were picked on it ("local"). */
export function chooseColors(choice: "global" | "local") {
    store(CHOICE_KEY, choice);
}

/**
 * At start: a device that picked no colors of its own takes the "G" theme's, which another device may have changed. A
 * device that never chose counts as one that follows where its colors are still the app's own.
 */
export async function followGlobal(app: AppStore): Promise<void> {
    const { themes, global } = await loadShared();
    const theme = themes.find((each) => each.id === global);
    const { current, applied } = app.getState().fontSettings;
    const choice = readStored(CHOICE_KEY);

    // "" is white, and "auto" is following the light theme's: neither is a color the reader picked.
    const untouched = [applied.headColor, applied.backColor, applied.headDark, applied.backDark].every(
        (color) => color === "" || color === "auto",
    );

    // Colors on screen that aren't applied yet are left alone.
    if (!theme || COLOR_KEYS.some((key) => current[key] !== applied[key]) || !(choice === "global" || (!choice && untouched))) {
        return;
    }

    chooseColors("global");

    if (applied.headColor !== theme.value || (applied.headDark !== theme.value && applied.headDark !== "auto")) {
        app.dispatch(colorChanged(["headColor", theme.value]));
        app.dispatch(colorChanged(["headDark", theme.value]));
        app.dispatch(colorsApplied());
    }
}
