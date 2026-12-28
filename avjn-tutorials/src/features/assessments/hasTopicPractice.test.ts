import type { CurriculumModule } from "../../types/curriculum";
import { hasTopicPractice } from "./hasTopicPractice";
import { describe, expect, it } from "vitest";

describe("hasTopicPractice", () => {
    it("is a module's own choice in a tutorial without it", () => {
        expect(hasTopicPractice({ topicPractice: true } as CurriculumModule)).toBe(true);
        expect(hasTopicPractice({} as CurriculumModule)).toBe(false);
        expect(hasTopicPractice(undefined)).toBe(false);
    });
});
