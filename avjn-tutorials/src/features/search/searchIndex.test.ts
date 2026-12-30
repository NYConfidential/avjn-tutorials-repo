import { OUTLINE } from "../../test/render";
import type { CurriculumModule } from "../../types/curriculum";
import type { ModuleContent } from "../../types/lesson";
import { buildMenuTree } from "../curriculum/menuTree";
import { indexPassages, type Passage } from "./searchIndex";
import { describe, expect, it } from "vitest";

const module: CurriculumModule = {
    ...OUTLINE.modules[0],
    topicPractice: false,
    quizFile: "quizzes/module-01.json",
    interviewFile: "interview/module-01.json",
};

const content = {
    id: "1",
    level: "module",
    goal: "The **goal**",
    children: [
        {
            id: "1.1.1.1",
            level: "section",
            explanation: "The **topic overview**.",
            children: [],
        },
        {
            id: "1.1.1.1.1",
            level: "subsection",
            explanation: "Use `List<T>`.",
            pitfalls: ["Mind it"],
            exercise: { prompt: "Try", hints: ["Hint"], starterCode: "" },
            codeExamples: [{ title: "Example", code: "var x = 1;", expectedOutput: "1" }],
            quiz: [{ id: "1.1.1.1.1-q1", question: "Why?", options: ["a", "b"], explanation: "so" }],
        },
    ],
} as unknown as ModuleContent;

const quizzes = { quizzes: [{ questions: [{ id: "1-quiz-1-q1", prompt: "Which?", options: ["x"], code: "Run();" }] }] };

const interview = {
    questions: [
        { id: "1-iq-1", question: "How?", answer: "Thus", keyPoints: [], followUps: [{ question: "And?", answer: "Or" }] },
    ],
};

function index() {
    const maps = indexPassages(buildMenuTree([module], {}), {
        content: { "1": { content } },
        files: { [module.quizFile!]: { data: quizzes as never }, [module.interviewFile!]: { data: interview as never } },
    });

    return new Map<string, Passage[]>(maps.flatMap((map) => [...map]));
}

describe("indexPassages", () => {
    it("lists a subsection's text and code, without bold marks and backticks", () => {
        const passages = index();

        // A goal isn't shown on any page, so a search doesn't count it.
        expect(passages.get("1")).toBeUndefined();
        expect(passages.get("1.1.1.1.1")).toContainEqual({ field: "text", text: "Use List<T>.\nMind it\nTry\nHint" });
        expect(passages.get("1.1.1.1.1")).toContainEqual({
            field: "code",
            text: "Example\nvar x = 1;\n1",
            anchor: "1.1.1.1.1-example-1",
        });
        expect(passages.get("1.1.1.1.1")).toContainEqual(expect.objectContaining({ field: "quizzes", anchor: "1.1.1.1.1-q1" }));
    });

    it("indexes prose-only sections at their own headings", () => {
        expect(index().get("1.1.1.1")).toEqual([{ field: "text", text: "The topic overview." }]);
    });

    it("lists the module's questions under its pages, with where each one is", () => {
        const passages = index();

        expect(passages.get("1.quizzes")).toEqual([
            { field: "quizzes", text: "Which?\nx", anchor: "1.quizzes/1-quiz-1-q1" },
            { field: "code", text: "Run();", anchor: "1.quizzes/1-quiz-1-q1" },
        ]);
        expect(passages.get("1.interview")).toEqual([
            { field: "interview", text: "How?\nThus\nAnd?\nOr", anchor: "1.interview/1-iq-1" },
        ]);
    });
});
