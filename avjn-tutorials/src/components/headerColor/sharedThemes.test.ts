import type { AppStore } from "../../app/store";
import { store } from "../../app/store";
import { colorChanged, colorsApplied } from "../../features/settings/fontSettingsSlice";
import { chooseColors, followGlobal, loadShared, toDto, toValue } from "./sharedThemes";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const PINK = "#ffc0cb,#fff1e0,100,0,90,rm70,s80";
const BLUE = "#1d5fd6,#1d5fd6,55,70,90";

/** The API with one theme, marked "G". */
function serve(value = PINK) {
    const answer = { themes: [{ ...toDto("Pink", value), id: 3 }], current: { globalThemeId: 3 } };
    vi.stubGlobal("fetch", () => Promise.resolve(new Response(JSON.stringify(answer))));
}

const colors = (app: AppStore) => app.getState().fontSettings.applied;

function pick(value: string) {
    store.dispatch(colorChanged(["headColor", value]));
    store.dispatch(colorChanged(["headDark", value]));
    store.dispatch(colorsApplied());
}

beforeEach(() => {
    localStorage.clear();
    pick("");
});
afterEach(() => vi.unstubAllGlobals());

describe("sharedThemes", () => {
    it("sends a theme's colors and style and reads them back", () => {
        expect(toDto("Pink", PINK)).toMatchObject({
            kind: "radial",
            radialStart: "middle",
            radialSize: 70,
            saturation: 80,
            colors: ["#ffc0cb", "#fff1e0"],
        });

        for (const value of [PINK, BLUE, "#ffc0cb,#fff1e0,100,0,45,#ffe4ea"]) {
            expect(toValue(toDto("A", value))).toBe(value);
        }
    });

    it("keeps a copy for when the API can't answer", async () => {
        serve();
        const shared = await loadShared();
        vi.stubGlobal("fetch", () => Promise.resolve(new Response(null, { status: 500 })));
        expect(await loadShared()).toEqual(shared);
        expect(shared.global).toBe(3);
    });

    it("gives a device with no colors of its own the G theme, and its later changes", async () => {
        serve();
        await followGlobal(store);
        expect(colors(store).headColor).toBe(PINK);
        serve(BLUE);
        await followGlobal(store);
        expect(colors(store).headColor).toBe(BLUE);
    });

    it("leaves a device with its own pick alone, chosen or older than the G theme", async () => {
        serve();
        pick(BLUE);
        await followGlobal(store);
        expect(colors(store).headColor).toBe(BLUE);
        pick("");
        chooseColors("local");
        await followGlobal(store);
        expect(colors(store).headColor).toBe("");
    });
});
