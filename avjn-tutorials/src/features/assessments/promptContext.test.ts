import type { CurriculumModule } from "../../types/curriculum";
import type { ModuleContent } from "../../types/lesson";
import { assessmentPromptContext } from "./promptContext";
import { describe, expect, it } from "vitest";

const module = { id: "13", title: "Generics" } as CurriculumModule;

const content = {
    id: "13",
    level: "module",
    title: "Generics",
    children: [{ id: "13.2", level: "lesson", title: "Constraints", children: [] }],
} as unknown as ModuleContent;

describe("assessmentPromptContext", () => {
    it("names a module page's question and what it covers", () => {
        expect(assessmentPromptContext(module, "quizzes", content, "Quiz 2", ["13.2", "13.9"])).toEqual({
            path: "M13.Q",
            trail: ["M13: Generics", "Quizzes: Quiz 2", "Covers M13.L2: Constraints", "Covers M13.L9"],
        });
    });

    it("names the topic of a topic's own question", () => {
        expect(assessmentPromptContext(module, "interview", null, "", [], "13.2.1")).toEqual({
            path: "M13.L2.T1.IQ",
            trail: ["M13: Generics", "M13.L2.T1: ", "Interview Questions"],
        });
    });
});
