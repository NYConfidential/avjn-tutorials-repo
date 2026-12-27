import type { Curriculum } from "../../types/curriculum";
import { differences } from "./differences";
import { expect, test } from "vitest";

const curriculum: Curriculum = {
    version: 1,
    title: "Course",
    modules: [
        {
            id: "1",
            order: 1,
            title: "Start",
            contentFile: "lessons/module-01.json",
            quizFile: "quizzes/module-01.json",
            lessons: [],
        },
        { id: "2", order: 2, title: "Next", contentFile: "lessons/module-02.json", lessons: [] },
    ],
};

test("names what changed, is new or was removed, module by module", () => {
    const at = (path: string) => `public/content/csharp/${path}`;
    const files = { [at("lessons/module-01.json")]: "new", [at("quizzes/module-01.json")]: "q", [at("types.json")]: "t" };
    const database = { [at("lessons/module-01.json")]: "old", [at("types.json")]: "t", [at("lessons/module-09.json")]: "x" };

    expect(differences("csharp", files, database, curriculum)).toEqual([
        "1. Start: lesson changed, quiz new",
        "lessons/module-09.json removed",
    ]);
});
