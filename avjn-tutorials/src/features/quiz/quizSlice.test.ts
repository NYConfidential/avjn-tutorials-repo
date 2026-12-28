import reducer, { answerCleared, answerSelected } from "./quizSlice";
import { describe, expect, it } from "vitest";

describe("quizSlice", () => {
    it("keeps one answer for each question until it is cleared", () => {
        let state = reducer(undefined, answerSelected({ questionId: "q1", optionIndex: 1 }));
        state = reducer(state, answerSelected({ questionId: "q1", optionIndex: 2 }));
        expect(state.answers).toEqual({ q1: 2 });

        expect(reducer(state, answerCleared("q1")).answers).toEqual({});
    });
});
