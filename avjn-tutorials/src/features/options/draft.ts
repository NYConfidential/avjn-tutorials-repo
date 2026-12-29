/** Unapplied Options changes, carried over the reload that the update bar's Refresh button makes. */
import type { FontLayers } from "../settings/fontSettingsSlice";
import type { OptionsTab } from "./optionsTabs";

export interface OptionsDraft {
    current: FontLayers;
    /** Where the window was: the tab, how far down it, and whether it was open. */
    tab: OptionsTab;
    top: number;
    open: boolean;
}

const KEY = "tutorial:options-draft";

/** Called as the page goes: only Refresh, which leaves its mark first, keeps the changes. */
export function keepDraft(draft: OptionsDraft): void {
    try {
        if (sessionStorage.getItem("tutorial:show-history")) {
            sessionStorage.setItem(KEY, JSON.stringify(draft));
        }
    } catch {
        // Storage can be full or disabled; the changes are then lost, as on any reload.
    }
}

/** Reads the changes once. */
export function takeDraft(): OptionsDraft | null {
    try {
        const saved = sessionStorage.getItem(KEY);
        sessionStorage.removeItem(KEY);
        return saved ? (JSON.parse(saved) as OptionsDraft) : null;
    } catch {
        return null;
    }
}
