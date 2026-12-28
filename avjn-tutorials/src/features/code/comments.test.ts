import { type CommentLayout, joinSentences, layoutComments, wrapWords } from "./comments";
import { describe, expect, it } from "vitest";

const layout: CommentLayout = { width: 40, box: Infinity, wraps: false, output: "below", halved: false };
const comment = (text: string) => `<span class="hljs-comment">${text}</span>`;

describe("layoutComments", () => {
    it("keeps a short comment as a // line", () => {
        expect(layoutComments([`    ${comment("// Set bit 4")}`], layout, true)).toEqual([
            { html: `    ${comment("// Set bit 4")}`, comment: true },
        ]);
    });

    it("turns a comment too long for the width into a block", () => {
        const lines = [
            comment("// Shortens the text to the given number of characters, and when"),
            comment("// it cuts, says so."),
        ];

        expect(layoutComments(lines, layout, true)).toEqual([
            { indent: "", lines: ["Shortens the text to the given number of characters, and when it cuts, says so."] },
        ]);
    });

    it("moves an output comment under its line and continues it on more // lines", () => {
        const line = `  Print(x); ${comment("// Output 1: 16, a mask with only bit 4 set")}`;

        expect(layoutComments([line], layout, false)).toEqual([
            { html: "  Print(x);", comment: false },
            { html: `  ${comment("// Output 1: 16, a mask with only bit")}`, comment: true },
            { html: `  ${comment("// 4 set")}`, comment: true },
        ]);
    });

    it("leaves an output comment beside its line when asked to", () => {
        const line = `Print(x); ${comment("// Output 1: 16")}`;

        expect(layoutComments([line], { ...layout, output: "beside" }, false)).toEqual([{ html: line, comment: false }]);
    });
});

describe("joinSentences", () => {
    it("joins a full line to the next, and keeps short lines and list items on their own", () => {
        const full = "Two polite workers move in lock-step, and each of them needs both";

        expect(joinSentences(["Steps:", "1. read", "2. add one", full, "resources.", "Done."])).toEqual([
            "Steps:",
            "1. read",
            "2. add one",
            `${full} resources.`,
            "Done.",
        ]);
    });
});

describe("wrapWords", () => {
    it("breaks between words", () => {
        expect(wrapWords("one two three four", 12)).toEqual(["one two", "three four"]);
    });
});
