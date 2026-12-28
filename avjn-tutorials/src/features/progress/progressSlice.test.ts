import reducer, { boxShown, initialProgressState, interviewRated, progressReset, quizAttempted } from "./progressSlice";
import { describe, expect, it } from "vitest";

const attempt = (correct: number, total: number) => quizAttempted({ quizId: "1-quiz-1", score: { correct, total } });
const best = (...scores: ReturnType<typeof attempt>[]) => scores.reduce(reducer, initialProgressState).quizBest["1-quiz-1"];

describe("progressSlice", () => {
    it("keeps the best attempt", () => {
        expect(best(attempt(4, 5), attempt(2, 5))).toEqual({ correct: 4, total: 5 });
        expect(best(attempt(2, 5), attempt(4, 5))).toEqual({ correct: 4, total: 5 });
    });

    it("starts over when the quiz's number of questions changed", () => {
        expect(best(attempt(5, 5), attempt(3, 6))).toEqual({ correct: 3, total: 6 });
    });

    it("clears a rating when the reader picks it again", () => {
        const rate = interviewRated({ questionId: "1-iq-1", rating: "known" });
        const once = reducer(initialProgressState, rate);

        expect(once.interviewRatings).toEqual({ "1-iq-1": "known" });
        expect(reducer(once, rate).interviewRatings).toEqual({});
    });

    it("forgets everything on reset", () => {
        const state = reducer(initialProgressState, boxShown({ id: "1.1.1.1.1", show: false, revision: 2 }));
        expect(state.showChoices["1.1.1.1.1"]).toEqual({ show: false, revision: 2 });

        expect(reducer(state, progressReset())).toEqual(initialProgressState);
    });
});
