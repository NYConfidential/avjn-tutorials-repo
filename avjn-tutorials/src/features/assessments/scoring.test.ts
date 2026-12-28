import type { AssessmentQuestion } from "../../types/assessment";
import { formatScore, isAnsweredCorrectly, percent } from "./scoring";
import { describe, expect, it } from "vitest";

const question = { correct: [0, 2] } as AssessmentQuestion;

describe("scoring", () => {
    it("counts an answer only with exactly the right options", () => {
        expect(isAnsweredCorrectly(question, [2, 0])).toBe(true);
        expect(isAnsweredCorrectly(question, [0])).toBe(false);
        expect(isAnsweredCorrectly(question, [0, 1])).toBe(false);
        expect(isAnsweredCorrectly(question, [0, 1, 2])).toBe(false);
        expect(isAnsweredCorrectly(question, undefined)).toBe(false);
    });

    it("words a score with its percentage", () => {
        expect(formatScore({ correct: 7, total: 9 })).toBe("7 of 9 (78%)");
        expect(percent({ correct: 0, total: 0 })).toBe(0);
    });
});
