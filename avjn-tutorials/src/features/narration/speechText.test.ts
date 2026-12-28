import type { ContentNode, SubsectionNode } from "../../types/lesson";
import { readableSubsections, subsectionSpeech } from "./speechText";
import { describe, expect, it } from "vitest";

const node = (explanation: string, pitfalls: string[] = []) =>
    ({ level: "subsection", title: "Generics", explanation, pitfalls }) as unknown as SubsectionNode;

describe("subsectionSpeech", () => {
    it("reads the title, the explanation and the pitfalls, with a stop after each item", () => {
        expect(subsectionSpeech(node("Two kinds:\n- one\n- two\n\n1. first", ["Careful!"]))).toEqual([
            "Generics.",
            "Two kinds:",
            "one.",
            "two.",
            "1, first.",
            "Pitfalls.",
            "Careful!",
        ]);
    });

    it("words the symbols a voice would read badly", () => {
        const [, spoken] = subsectionSpeech(node("**Use** `List<List<int>>` when a != b => c === d"));

        expect(spoken).toBe("Use List of List of int when a not equals b arrow c triple equals d");
    });

    it("cuts a long sentence at a comma or a space", () => {
        const long = `${"word ".repeat(30)}end, ${"more ".repeat(30)}done.`;
        const [, ...pieces] = subsectionSpeech(node(long));

        expect(pieces).toHaveLength(2);
        expect(pieces[0]).toMatch(/end,$/);
        expect(pieces.every((piece) => piece.length <= 200)).toBe(true);
        expect(pieces.join(" ")).toBe(long);
    });
});

describe("readableSubsections", () => {
    it("lists those with something to read, in page order", () => {
        const first = node("a");

        const topic = {
            level: "topic",
            children: [{ level: "section", children: [first, node("  ")] }],
        } as unknown as ContentNode;

        expect(readableSubsections(topic)).toEqual([first]);
    });
});
