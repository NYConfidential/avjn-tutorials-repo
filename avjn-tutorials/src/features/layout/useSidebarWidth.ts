import { isStacked } from "../../app/screen";
import { readStored, store } from "../../app/storage";
import { parseDeepLink } from "../discuss/deepLinks";
import { reloadedOnMenu } from "../navigation/reload";
import { uiZoom } from "../settings/uiZoom";
import { useCallback, useState } from "react";

export const SIDEBAR_MIN = 220;
export const SIDEBAR_MAX = 600;
const SIDEBAR_DEFAULT = 340;
const STORAGE_KEY = "csharp-tutorial:sidebar-width";
const OPEN_KEY = "csharp-tutorial:sidebar-open";

/** The widest the menu may be right now: never more than half the window, so the lesson keeps room. */
export function sidebarMax(): number {
    return Math.max(SIDEBAR_MIN, Math.min(SIDEBAR_MAX, Math.floor(window.innerWidth / 2 / uiZoom())));
}

function clamp(width: number, max = SIDEBAR_MAX): number {
    return Math.round(Math.min(max, Math.max(SIDEBAR_MIN, width)));
}

function readStoredWidth(): number {
    const stored = Number(readStored(STORAGE_KEY));
    return stored ? clamp(stored) : SIDEBAR_DEFAULT;
}

/** The contents menu's width in pixels, kept between visits. */
export function useSidebarWidth() {
    const [width, setWidthState] = useState(readStoredWidth);

    const setWidth = useCallback((next: number) => {
        const clamped = clamp(next, sidebarMax());
        setWidthState(clamped);
        store(STORAGE_KEY, String(clamped));
    }, []);

    return [width, setWidth] as const;
}

function readStoredOpen(): boolean {
    // Where the menu sits above the lesson, a pick hides it, so a visit starts with it open, unless the address
    // names a place: the reader gets that place, not the menu. A refresh made on the menu stays on it.
    if (isStacked()) {
        return reloadedOnMenu || !parseDeepLink(window.location.hash);
    }

    return readStored(OPEN_KEY) !== "false";
}

/** Whether the contents menu is shown, kept between visits on wider screens. */
export function useSidebarOpen() {
    const [open, setOpenState] = useState(readStoredOpen);

    const setOpen = useCallback((next: boolean) => {
        setOpenState(next);
        store(OPEN_KEY, String(next));
    }, []);

    return [open, setOpen] as const;
}
