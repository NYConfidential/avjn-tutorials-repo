import { beforeEach, describe, expect, it, vi } from "vitest";

async function open(address: string) {
    window.history.replaceState(null, "", address);
    vi.resetModules();
    return import("./tutorials");
}

beforeEach(() => window.history.replaceState(null, "", "/"));

describe("the tutorial the address names", () => {
    it("is the one in ?tutorial", async () => {
        const { tutorial, onFrontPage } = await open("/?tutorial=react#/1.1");

        expect(tutorial.id).toBe("react");
        expect(onFrontPage).toBe(false);
    });

    it("is none on the front page, or for an unknown name", async () => {
        expect((await open("/")).onFrontPage).toBe(true);
        expect((await open("/?tutorial=cobol")).onFrontPage).toBe(true);
    });

    it("is C# for a link made before there was a front page, and the address says so from then on", async () => {
        const { tutorial } = await open("/#/13.5");

        expect(tutorial.id).toBe("csharp");
        expect(window.location.search + window.location.hash).toBe("?tutorial=csharp#/13.5");
    });

    it("builds the address of a tutorial and of the front page", async () => {
        const { tutorialUrl } = await open("/");

        expect([tutorialUrl("claude"), tutorialUrl(null)]).toEqual(["/?tutorial=claude", "/"]);
    });
});
