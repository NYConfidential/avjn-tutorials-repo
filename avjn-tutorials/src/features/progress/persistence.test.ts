import { loadProgress, saveProgress } from "./persistence";
import { initialProgressState } from "./progressSlice";
import { describe, expect, it, vi } from "vitest";

const KEY = "csharp-v2-tutorial:progress:v1";

describe("saved progress", () => {
    it("comes back as it was saved", () => {
        const progress = { ...initialProgressState, quizBest: { "1-quiz-1": { correct: 3, total: 4 } } };

        saveProgress(progress);

        expect(loadProgress()).toEqual(progress);
    });

    it("keeps the exercise choices of an older save", () => {
        localStorage.setItem(KEY, JSON.stringify({ exerciseChoices: { a: { show: true, revision: 1 } } }));

        expect(loadProgress()).toEqual({ ...initialProgressState, showChoices: { a: { show: true, revision: 1 } } });
    });

    it("starts afresh from a broken save", () => {
        localStorage.setItem(KEY, "{");

        expect(loadProgress()).toEqual(initialProgressState);
    });

    it("goes on when storage is full", () => {
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("full");
        });

        expect(() => saveProgress(initialProgressState)).not.toThrow();
    });
});
