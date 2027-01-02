import { beforeEach, describe, expect, it, vi } from "vitest";

async function open(address: string) {
    window.history.replaceState(null, "", address);
    vi.resetModules();
    return import("./tutorials");
}

beforeEach(() => window.history.replaceState(null, "", "/"));

describe("the tutorial the address names", () => {
    it("is the one in ?tutorial", async () => {
        const { tutorial, onFrontPage } = await open("/?tutorial=react-v2#/1.1");

        expect(tutorial.id).toBe("react-v2");
        expect(onFrontPage).toBe(false);
    });

    it("is none on the front page, or for an unknown name", async () => {
        expect((await open("/")).onFrontPage).toBe(true);
        expect((await open("/?tutorial=cobol")).onFrontPage).toBe(true);
    });

    it.each([
        ["/?tutorial=csharp#/13.5", "C#"],
        ["/?tutorial=react#/1.1", "React TypeScript"],
        ["/#/13.5", "C#"],
    ])("shows the catalog without remapping the retired address %s", async (address, name) => {
        const { onFrontPage, retiredTutorialName } = await open(address);

        expect(onFrontPage).toBe(true);
        expect(retiredTutorialName).toBe(name);
        expect(window.location.search + window.location.hash).toBe(address.slice(1));
    });

    it("builds the address of a tutorial and of the front page", async () => {
        const { tutorialUrl } = await open("/");

        expect([tutorialUrl("claude"), tutorialUrl(null)]).toEqual(["/?tutorial=claude", "/"]);
    });
});
