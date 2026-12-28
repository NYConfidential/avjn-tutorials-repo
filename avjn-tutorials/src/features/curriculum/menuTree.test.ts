import { OUTLINE } from "../../test/render";
import type { CurriculumModule } from "../../types/curriculum";
import type { ModuleContent } from "../../types/lesson";
import { buildMenuTree, flattenVisible } from "./menuTree";
import { describe, expect, it } from "vitest";

const plain: CurriculumModule = { ...OUTLINE.modules[0], topicPractice: false, contentFile: "lessons/module-01.json" };

const content = {
    id: "1",
    level: "module",
    children: [
        {
            id: "1.1",
            level: "lesson",
            children: [
                {
                    id: "1.1.1",
                    level: "topic",
                    children: [
                        {
                            id: "1.1.1.1",
                            level: "section",
                            title: "A section",
                            children: [{ id: "1.1.1.1.1", level: "subsection", title: "A subsection" }],
                        },
                    ],
                },
            ],
        },
    ],
} as unknown as ModuleContent;

const firstTopic = (entry?: { status: string; content: ModuleContent | null }, module = plain) =>
    buildMenuTree([module], { "1": entry })[0].children[0].children[0];

describe("buildMenuTree", () => {
    it("shows a topic as loading until its module's file arrives", () => {
        expect(firstTopic()).toMatchObject({ loading: true, expandable: true, children: [] });
        expect(firstTopic({ status: "failed", content: null })).toMatchObject({ loading: false, expandable: false });
    });

    it("lists the sections and subsections from the file", () => {
        const topic = firstTopic({ status: "succeeded", content });

        expect(topic.children.map((c) => c.title)).toEqual(["A section"]);
        expect(topic.children[0].children.map((c) => c.id)).toEqual(["1.1.1.1.1"]);
    });

    it("puts Quizzes and Interview Questions after a module's lessons, marked soon while unwritten", () => {
        const [module] = buildMenuTree([{ ...plain, quizFile: "quizzes/module-01.json" }], {});

        expect(module.children.slice(-2).map(({ id, title, soon }) => ({ id, title, soon }))).toEqual([
            { id: "1.quizzes", title: "Quizzes", soon: false },
            { id: "1.interview", title: "Interview Questions", soon: true },
        ]);
    });

    it("puts them under each topic instead, with topic practice", () => {
        const topic = firstTopic({ status: "succeeded", content }, { ...plain, topicPractice: true });

        expect(topic.children.map((c) => c.title)).toEqual(["A section", "Quiz", "Interview Questions"]);
    });

    it("marks an outline-only module as soon", () => {
        expect(buildMenuTree([{ ...plain, outlineOnly: true }], {})[0].soon).toBe(true);
    });

    it("lists what is visible by what is open", () => {
        const items = buildMenuTree([plain], {});

        expect(flattenVisible(items, {}).map((i) => i.id)).toEqual(["1"]);
        expect(flattenVisible(items, { "1": true }).map((i) => i.id)).toEqual(["1", "1.1", "1.2", "1.quizzes", "1.interview"]);
    });
});
