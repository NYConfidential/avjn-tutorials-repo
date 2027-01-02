import { beforeEach, describe, expect, it, vi } from "vitest";

const PROGRESS = "csharp-v2-tutorial:progress:v1";
const SETTINGS = "csharp-tutorial:font-settings:v4";

beforeEach(() => vi.resetModules());

async function load() {
    const { store } = await import("./store");
    const settings = await import("../features/settings/fontSettingsSlice");
    const progress = await import("../features/progress/progressSlice");
    return { store, ...settings, ...progress };
}

describe("the store", () => {
    it("saves progress as it changes", async () => {
        const { store, quizAttempted } = await load();

        store.dispatch(quizAttempted({ quizId: "1-quiz-1", score: { correct: 1, total: 2 } }));

        expect(JSON.parse(localStorage.getItem(PROGRESS)!).quizBest["1-quiz-1"]).toEqual({ correct: 1, total: 2 });
    });

    it("saves settings only once they are applied", async () => {
        const { store, themeChanged, changesApplied } = await load();

        store.dispatch(themeChanged("dark"));
        expect(localStorage.getItem(SETTINGS)).toBeNull();

        store.dispatch(changesApplied());
        expect(JSON.parse(localStorage.getItem(SETTINGS)!).theme).toBe("dark");
    });

    it("opens with what was saved", async () => {
        localStorage.setItem(PROGRESS, JSON.stringify({ interviewRatings: { "1-iq-1": "known" } }));

        const { store } = await load();

        expect(store.getState().progress.interviewRatings).toEqual({ "1-iq-1": "known" });
    });
});
