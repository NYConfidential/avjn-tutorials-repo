/** A small tutorial with one of everything, and a way to render a part of the app over it. */
import assessmentsReducer, { fetchAssessmentFile } from "../features/assessments/assessmentsSlice";
import lessonsReducer, { fetchModuleContent } from "../features/content/lessonsSlice";
import curriculumReducer, { fetchCurriculum } from "../features/curriculum/curriculumSlice";
import progressReducer from "../features/progress/progressSlice";
import quizReducer from "../features/quiz/quizSlice";
import searchReducer from "../features/search/searchSlice";
import fontSettingsReducer from "../features/settings/fontSettingsSlice";
import type { AssessmentQuestion, InterviewFile, InterviewQuestion, QuizFile } from "../types/assessment";
import type { Curriculum } from "../types/curriculum";
import type { ModuleContent, SubsectionNode } from "../types/lesson";
import { configureStore } from "@reduxjs/toolkit";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { Provider } from "react-redux";
import { vi } from "vitest";

export const CURRICULUM: Curriculum = {
    version: 1,
    title: "Test",
    modules: [
        {
            id: "1",
            order: 1,
            title: "Basics",
            contentFile: "lessons/module-01.json",
            quizFile: "quizzes/module-01.json",
            interviewFile: "interview/module-01.json",
            topicPractice: true,
            checked: "2026-12-24",
            lessons: [
                {
                    id: "1.1",
                    order: 1,
                    title: "Values",
                    topics: [
                        { id: "1.1.1", order: 1, title: "Numbers" },
                        { id: "1.1.2", order: 2, title: "Text" },
                    ],
                },
            ],
        },
        { id: "2", order: 2, title: "Later", contentFile: null, lessons: [{ id: "2.1", order: 1, title: "Soon", topics: [] }] },
    ],
};

export function subsection(id: string, over: Partial<SubsectionNode> = {}): SubsectionNode {
    return {
        id,
        title: `Part ${id}`,
        parentId: id.slice(0, id.lastIndexOf(".")),
        level: "subsection",
        explanation: `Explains ${id}.`,
        codeExamples: [],
        pitfalls: [],
        exercise: { prompt: "", starterCode: "", hints: [] },
        quiz: [],
        sources: [],
        ...over,
    };
}

export const CONTENT: ModuleContent = {
    id: "1",
    title: "Basics",
    parentId: null,
    level: "module",
    children: [
        {
            id: "1.1",
            title: "Values",
            parentId: "1",
            level: "lesson",
            goal: "Know your values.",
            children: [
                {
                    id: "1.1.1",
                    title: "Numbers",
                    parentId: "1.1",
                    level: "topic",
                    children: [
                        {
                            id: "1.1.1.1",
                            title: "Integers",
                            parentId: "1.1.1",
                            level: "section",
                            children: [subsection("1.1.1.1.1"), subsection("1.1.1.1.2")],
                        },
                        {
                            id: "1.1.1.2",
                            title: "Decimals",
                            parentId: "1.1.1",
                            level: "section",
                            children: [subsection("1.1.1.2.1")],
                        },
                    ],
                },
                {
                    id: "1.1.2",
                    title: "Text",
                    parentId: "1.1",
                    level: "topic",
                    children: [
                        {
                            id: "1.1.2.1",
                            title: "Strings",
                            parentId: "1.1.2",
                            level: "section",
                            children: [subsection("1.1.2.1.1")],
                        },
                    ],
                },
            ],
        },
    ],
};

export function question(id: string, over: Partial<AssessmentQuestion> = {}): AssessmentQuestion {
    return {
        id,
        kind: "single",
        prompt: `Question ${id}?`,
        options: ["Yes", "No", "Maybe"],
        correct: [0],
        explanation: "Because.",
        relatedIds: ["1.1.1.1"],
        ...over,
    };
}

const SOURCE = { name: "The docs", url: "https://example.com/docs", license: "MIT" };

export const QUIZZES: QuizFile = {
    moduleId: "1",
    sources: [SOURCE],
    quizzes: [
        {
            id: "1-quiz-1",
            topicId: "1.1.1",
            title: "Counting",
            description: "About counting.",
            questions: [
                question("1-quiz-1-q1"),
                question("1-quiz-1-q2", { kind: "multiple", correct: [0, 2], relatedIds: ["1.1.1.2"] }),
            ],
        },
        {
            id: "1-quiz-2",
            topicId: "1.1.1",
            title: "Output",
            description: "About output.",
            questions: [question("1-quiz-2-q1", { kind: "output", code: "print(1)" })],
        },
    ],
};

export function interviewQuestion(id: string, over: Partial<InterviewQuestion> = {}): InterviewQuestion {
    return {
        id,
        topicId: "1.1.1",
        question: `Why ${id}?`,
        answer: `Answer to ${id}.`,
        keyPoints: ["A point"],
        followUps: [{ question: "And then?", answer: "Then this." }],
        relatedIds: ["1.1.1.1"],
        ...over,
    };
}

export const INTERVIEW: InterviewFile = {
    moduleId: "1",
    sources: [SOURCE],
    questions: [interviewQuestion("1-iq-1"), interviewQuestion("1-iq-2", { followUps: [], relatedIds: ["1.1.1.2"] })],
};

export function appStore() {
    return configureStore({
        reducer: {
            curriculum: curriculumReducer,
            lessons: lessonsReducer,
            assessments: assessmentsReducer,
            quiz: quizReducer,
            search: searchReducer,
            progress: progressReducer,
            fontSettings: fontSettingsReducer,
        },
    });
}

export type Store = ReturnType<typeof appStore>;

/** A store as after loading: the outline, and the first module's lessons, quizzes and interview questions. */
export function loadedStore(curriculum = CURRICULUM, content = CONTENT) {
    const store = appStore();
    store.dispatch(fetchCurriculum.fulfilled({ curriculum, source: "files" }, "test"));
    store.dispatch(fetchModuleContent.fulfilled(content, "test", { id: "1", contentFile: "lessons/module-01.json" }));
    store.dispatch(fetchAssessmentFile.fulfilled(QUIZZES, "test", "quizzes/module-01.json"));
    store.dispatch(fetchAssessmentFile.fulfilled(INTERVIEW, "test", "interview/module-01.json"));
    return store;
}

export function renderApp(element: ReactElement, store: Store = loadedStore()) {
    return { store, ...render(element, { wrapper: ({ children }) => <Provider store={store}>{children}</Provider> }) };
}

/** Stands in for what jsdom lacks: scrolling, size changes and modal dialogs. Gives back the scrollIntoView spy. */
export function stubLayout() {
    const scrollIntoView = vi.fn();
    Object.defineProperty(document, "fonts", {
        configurable: true,
        value: { addEventListener: () => {}, removeEventListener: () => {} },
    });
    window.ResizeObserver ??= class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
    Element.prototype.scrollIntoView = scrollIntoView;
    Element.prototype.scrollTo = vi.fn();
    Element.prototype.scrollBy = vi.fn();
    window.scrollTo = vi.fn();
    window.scrollBy = vi.fn();
    HTMLDialogElement.prototype.show = HTMLDialogElement.prototype.showModal = function () {
        this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
        this.open = false;
        this.dispatchEvent(new Event("close"));
    };
    return scrollIntoView;
}

/** Gives the current history step what the app writes to it, so a page can keep its state with the visit. */
export function startVisit() {
    window.history.replaceState({ "csharp-tutorial:place": true, path: "", data: {} }, "");
}
