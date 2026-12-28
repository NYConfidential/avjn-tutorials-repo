import type { AssessmentQuestion, InterviewQuestion } from "../../types/assessment";
import type { QuizQuestion, TypeDeclaration } from "../../types/lesson";
import {
    buildAssessmentQuestionPrompt,
    buildDeclarationPrompt,
    buildExamplePrompt,
    buildExercisePrompt,
    buildInterviewPrompt,
    buildQuestionPrompt,
    buildSubsectionPrompt,
    CLAUDE_NEW_CHAT_URL,
    MAX_URL_LENGTH,
    type PromptContext,
} from "./prompts";
import { describe, expect, it } from "vitest";

const context: PromptContext = { path: "M1.Q", trail: ["M1: Module", "Quizzes"], returnUrl: "https://app/#/1.quizzes" };
const sent = (url: string) => new URL(url).searchParams.get("q")!;
const long = Array.from({ length: 600 }, (_, i) => `var line${i} = ${i};`).join("\n");

const question = {
    id: "q1",
    kind: "multiple",
    prompt: "Which?",
    options: ["first", "second", "third"],
    correct: [0, 2],
    explanation: "THE-REASON",
    code: "Run();",
} as AssessmentQuestion;

const interview = {
    question: "How?",
    answer: "MODEL-ANSWER",
    keyPoints: ["KEY-POINT"],
    followUps: [{ question: "And then?", answer: "FOLLOW-ANSWER" }],
} as InterviewQuestion;

describe("code prompts", () => {
    it("send a short question and the code", () => {
        const prompt = buildExamplePrompt("explain", { title: "t", code: "var x = 1;" } as never);

        expect(prompt.url.startsWith(CLAUDE_NEW_CHAT_URL)).toBe(true);
        expect(sent(prompt.url)).toBe("Explain this example:\n\nvar x = 1;");
        expect(prompt.shortened).toBe(false);
    });

    it("cut long code from the link, but not from the clipboard", () => {
        const prompt = buildExamplePrompt("explain", { code: long } as never);

        expect(prompt.url.length).toBeLessThanOrEqual(MAX_URL_LENGTH);
        expect(sent(prompt.url)).toContain("the rest of the code was cut");
        expect(prompt.full).toContain("line599");
        expect(prompt.shortened).toBe(true);
    });

    it("leave room for the reader's own question with Ask", () => {
        const prompt = buildExamplePrompt("ask", { code: "var x = 1;\n" } as never);

        expect(sent(prompt.url)).toBe("var x = 1;\n\n");
        expect(prompt.bare).toBe(true);
    });

    it("send an exercise's description, or ask about it when there is no starter code", () => {
        const exercise = { prompt: "Write it.", starterCode: "class A {}" } as never;

        expect(sent(buildExercisePrompt("explain", exercise).url)).toContain("without giving me the solution");
        expect(sent(buildExercisePrompt("explain", exercise).url)).toContain("Write it.");
        expect(buildExercisePrompt("ask", { prompt: "Write it.", starterCode: "" } as never).full).toBe("Write it.");
    });

    it("name a subsection and a declared type rather than sending them", () => {
        expect(buildSubsectionPrompt("quiz", ["M1 A", "L1 B"]).full).toContain(": M1 A > L1 B");

        const name = (namespace: string | undefined, language: string) =>
            buildDeclarationPrompt("ask", ["M1"], { type: "T", namespace, language } as TypeDeclaration).full;

        expect(name("System", "csharp")).toContain("> type System.T");
        expect(name(undefined, "csharp")).toContain("> compiler-generated code for T");
        expect(name("react", "typescript")).toContain("> type definition of T in react");
        expect(name(undefined, "typescript")).toContain("> type definition of T");
    });
});

describe("a quiz question's prompt", () => {
    it.each(["explain", "tradeoffs", "quiz"] as const)("holds no answer before the quiz is scored (%s)", (mode) => {
        const { full } = buildAssessmentQuestionPrompt(mode, question, "Question 1", context, false);

        expect(full).not.toContain("THE-REASON");
        expect(full).not.toContain("Correct answer:");
        expect(full).toContain("C. third");
        expect(full).toContain("Return to question: https://app/#/1.quizzes");
    });

    it("gives the answers after scoring, except when quizzing", () => {
        const explain = buildAssessmentQuestionPrompt("explain", question, "Question 1", context, true);
        const quiz = buildAssessmentQuestionPrompt("quiz", question, "Question 1", context, true);

        expect(explain.full).toContain("Correct answers: A, C. THE-REASON");
        expect(quiz.full).not.toContain("THE-REASON");
    });

    it("cuts long code, and as a last resort asks to paste", () => {
        const cut = buildAssessmentQuestionPrompt("explain", { ...question, code: long }, "Q", context, true);
        expect(cut.url.length).toBeLessThanOrEqual(MAX_URL_LENGTH);
        expect(sent(cut.url)).toContain("cut to fit");

        const huge = { ...question, explanation: "x".repeat(MAX_URL_LENGTH) };
        const paste = buildAssessmentQuestionPrompt("explain", huge, "Q", context, true);
        expect(sent(paste.url)).toContain("Paste the full question");
        expect(paste.shortened).toBe(true);
    });

    it("fences code longer than any backticks inside it", () => {
        const options = ["```\na\n```", "b"];
        const { full } = buildAssessmentQuestionPrompt("explain", { ...question, options }, "Q", context, false);

        expect(full).toContain("````");
    });
});

describe("an interview question's prompt", () => {
    it("keeps everything that gives the answer away out of Interview me", () => {
        const { full } = buildInterviewPrompt("quiz", interview, "Question 1", context);

        expect(full).toContain("How?");
        expect(full).not.toMatch(/MODEL-ANSWER|KEY-POINT|FOLLOW-ANSWER|And then/);
    });

    it("sends the model answer to explain it", () => {
        const { full } = buildInterviewPrompt("explain", interview, "Question 1", context);

        expect(full).toContain("MODEL-ANSWER");
        expect(full).toContain("KEY-POINT");
        expect(full).toContain("Answer: FOLLOW-ANSWER");
    });

    it("drops the follow-ups' answers from a link that is too long", () => {
        const wordy = { ...interview, followUps: [{ question: "And then?", answer: "y".repeat(MAX_URL_LENGTH) }] };
        const prompt = buildInterviewPrompt("explain", wordy, "Question 1", context);

        expect(sent(prompt.url)).toContain("And then?");
        expect(sent(prompt.url)).not.toContain("yyyy");
    });
});

describe("a lesson's quick question", () => {
    const quick = { question: "Why?", options: ["a", "b"], answerIndex: 1, explanation: "BECAUSE" } as QuizQuestion;

    it("leaves the answer out only when quizzing", () => {
        expect(buildQuestionPrompt("explain", quick, "Question 1", context).full).toContain("Correct answer: B. BECAUSE");
        expect(buildQuestionPrompt("quiz", quick, "Question 1", context).full).not.toContain("BECAUSE");
    });

    it("asks to paste a question too long for a link", () => {
        const prompt = buildQuestionPrompt("explain", { ...quick, question: "z".repeat(MAX_URL_LENGTH) }, "Q", context);

        expect(sent(prompt.url)).toContain("Paste the full question");
    });
});
