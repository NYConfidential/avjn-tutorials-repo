import {
    anchorElementId,
    assessmentAnchorPath,
    deepLinkUrl,
    exampleAnchorId,
    parseDeepLink,
    showDeepLinkTarget,
} from "./deepLinks";
import { describe, expect, it, vi } from "vitest";

describe("parseDeepLink", () => {
    it("reads an example's link as its subsection", () => {
        expect(parseDeepLink(`#/${exampleAnchorId("13.5.2.1.1", 2)}`)).toEqual({
            page: "lesson",
            anchorId: "13.5.2.1.1-example-2",
            nodeId: "13.5.2.1.1",
        });
    });

    it("reads a topic's own quiz question", () => {
        const path = assessmentAnchorPath("2.1.1", "quizzes", "2-quiz-1-q3");

        expect(parseDeepLink(`#/${path}`)).toEqual({ page: "lesson", anchorId: path, nodeId: "2.1.1.quizzes" });
        expect(anchorElementId(path)).toBe("2-quiz-1-q3");
    });

    it("reads a module's pages, with and without a question", () => {
        expect(parseDeepLink("#/13.interview")).toEqual({
            page: "assessment",
            moduleId: "13",
            kind: "interview",
            anchorId: null,
        });
        expect(parseDeepLink("#/13.quizzes/13-quiz-2-q4")).toMatchObject({ kind: "quizzes", anchorId: "13-quiz-2-q4" });
    });

    it.each(["", "#13", "#/", "#/abc", "#/13.lessons", "#/%E0%A4%A"])("takes %j for no place", (hash) => {
        expect(parseDeepLink(hash)).toBeNull();
    });
});

describe("deepLinkUrl", () => {
    it("keeps the address's tutorial", () => {
        window.history.replaceState(null, "", "/?tutorial=react-v2#/1.1");

        expect(deepLinkUrl("2.3")).toBe(`${window.location.origin}/?tutorial=react-v2#/2.3`);
    });
});

describe("showDeepLinkTarget", () => {
    it("rings the element for three seconds", () => {
        vi.useFakeTimers();
        const target = document.createElement("div");
        target.scrollIntoView = vi.fn();

        showDeepLinkTarget(target);
        expect(target).toHaveClass("deep-link-target");

        vi.advanceTimersByTime(3000);
        expect(target).not.toHaveClass("deep-link-target");
        expect(target.scrollIntoView).toHaveBeenCalledOnce();
        vi.useRealTimers();
    });
});

describe("links to practices", () => {
    it("keeps the p of a practice", () => {
        expect(parseDeepLink("#/13.2.2.1.p3")).toMatchObject({ nodeId: "13.2.2.1.p3" });
        expect(parseDeepLink("#/13.2.2.1.p3-example-1")).toMatchObject({ nodeId: "13.2.2.1.p3" });
    });
});
