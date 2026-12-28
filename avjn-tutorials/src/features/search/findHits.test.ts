import { OUTLINE } from "../../test/render";
import { buildMenuTree } from "../curriculum/menuTree";
import { findHits } from "./findHits";
import { buildMatcher } from "./matcher";
import type { Passage } from "./searchIndex";
import { DEFAULT_OPTIONS, type SearchOptions } from "./searchSlice";
import { describe, expect, it } from "vitest";

const items = buildMenuTree(OUTLINE.modules, {});

const passages = new Map<string, Passage[]>([
    [
        "1.1.1",
        [
            { field: "code", text: "topic topic", anchor: "1.1.1-example-1" },
            { field: "text", text: "a topic" },
        ],
    ],
    ["1.quizzes", [{ field: "code", text: "needle();", anchor: "1.quizzes/q1" }]],
]);

function find(query: string, options: Partial<SearchOptions> = {}) {
    const all = { ...DEFAULT_OPTIONS, ...options };
    return findHits(items, [passages], buildMatcher(query, all)!, all);
}

describe("findHits", () => {
    it("counts the name's matches apart from those under it, in menu order", () => {
        expect(find("topic").map(({ id, count, named }) => ({ id, count, named }))).toEqual([
            { id: "1.1.1", count: 3, named: 1 },
            { id: "1.1.2", count: 0, named: 1 },
            { id: "1.2.1", count: 0, named: 1 },
            { id: "2.1.1", count: 0, named: 1 },
        ]);
    });

    it("goes to the most telling place when the name doesn't match", () => {
        expect(find("topic", { titles: false })).toEqual([{ id: "1.1.1", field: "text", count: 3, named: 0, anchor: undefined }]);
    });

    it("looks only where asked", () => {
        expect(find("topic", { titles: false, code: false })[0].count).toBe(1);
        expect(find("needle")).toHaveLength(0);
    });
});
