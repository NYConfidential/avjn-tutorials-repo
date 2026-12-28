import { buildMatcher } from "./matcher";
import { findInPage, inLookIn } from "./pageMatches";
import { DEFAULT_OPTIONS } from "./searchSlice";
import { describe, expect, it } from "vitest";

const page = (html: string) => Object.assign(document.createElement("main"), { innerHTML: html });

const find = (html: string, query: string) =>
    findInPage(page(html), buildMatcher(query, DEFAULT_OPTIONS)!, () => true).map((range) => range.toString());

describe("findInPage", () => {
    it("finds a match that runs through several pieces of text", () => {
        expect(find("<p>an <b>asy</b>nc <i>met</i>hod</p>", "async method")).toEqual(["async method"]);
    });

    it("finds every match, in reading order", () => {
        expect(find("<p>span Span</p><p>span</p>", "span")).toEqual(["span", "Span", "span"]);
    });

    it("doesn't join two blocks into one match", () => {
        expect(find("<p>one </p><p>two</p>", "one two")).toEqual([]);
    });

    it("leaves out the search card itself", () => {
        expect(find('<div class="page-search"><p>span</p></div>', "span")).toEqual([]);
    });
});

describe("inLookIn", () => {
    const element = page(
        '<div class="topic-types"><b></b></div><pre><b></b></pre><div class="assessment-page"><h2></h2></div><h3></h3><p></p>',
    );

    const at = (selector: string) => element.querySelector(selector)!;

    const none = {
        ...DEFAULT_OPTIONS,
        titles: false,
        code: false,
        areas: { ...DEFAULT_OPTIONS.areas, text: false, types: false },
    };

    it("goes by where on the page the text is", () => {
        expect([".topic-types b", "pre b", "h3", "p"].map((s) => inLookIn(at(s), none))).toEqual([false, false, false, false]);
        expect([".topic-types b", "pre b", "h3", "p"].map((s) => inLookIn(at(s), DEFAULT_OPTIONS))).toEqual([
            true,
            true,
            true,
            true,
        ]);
        expect(inLookIn(at(".assessment-page h2"), none)).toBe(true);
    });
});
