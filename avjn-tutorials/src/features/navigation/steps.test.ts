import { beforeEach, describe, expect, it, vi } from "vitest";

/** The installed app keeps its own list of places; a browser tab uses the browser's. */
async function load(installed: boolean) {
    vi.resetModules();
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: installed } as MediaQueryList);
    const { steps, STEP_MARK } = await import("./steps");
    return { steps: steps(), STEP_MARK };
}

async function pressBack() {
    const arrived = new Promise((done) => window.addEventListener("popstate", done, { once: true }));
    window.history.back();
    await arrived;
}

beforeEach(() => sessionStorage.clear());

describe("steps in a browser tab", () => {
    it("writes each place to the browser's history", async () => {
        const { steps } = await load(false);
        const length = window.history.length;

        steps.pushState({ n: 1 }, "", "#/1");

        expect(window.history.length).toBe(length + 1);
        expect(steps.state).toEqual({ n: 1 });
    });
});

describe("steps in the installed app", () => {
    it("adds only one browser step however many places are picked", async () => {
        const { steps, STEP_MARK } = await load(true);
        const length = window.history.length;

        steps.pushState({ n: 1 }, "", "#/1");
        steps.pushState({ n: 2 }, "", "#/2");
        steps.pushState({ n: 3 }, "", "#/3");

        expect(window.history.length).toBeLessThanOrEqual(length + 1);
        expect(window.history.state).toEqual({ [STEP_MARK]: "top" });
        expect(window.location.hash).toBe("#/3");
    });

    it("goes back through its own list, place by place", async () => {
        const { steps } = await load(true);
        const onPop = vi.fn();
        const stop = steps.listen(onPop, () => {});
        steps.pushState({ n: 1 }, "", "#/1");
        steps.pushState({ n: 2 }, "", "#/2");

        steps.back();
        await vi.waitFor(() => expect(onPop).toHaveBeenCalledTimes(1));
        expect(steps.state).toEqual({ n: 1 });
        expect(window.location.hash).toBe("#/1");

        await pressBack();
        await vi.waitFor(() => expect(onPop).toHaveBeenCalledTimes(2));
        expect(window.location.hash).toBe("");
        stop();
    });

    it("keeps the list for a reload", async () => {
        const first = await load(true);
        first.steps.pushState({ n: 1 }, "", "#/1");

        const again = await load(true);

        expect(again.steps.state).toEqual({ n: 1 });
    });

    it("forgets the places ahead when a new one is picked after Back", async () => {
        const { steps } = await load(true);
        const onPop = vi.fn();
        const stop = steps.listen(onPop, () => {});
        steps.pushState({ n: 1 }, "", "#/1");
        steps.pushState({ n: 2 }, "", "#/2");
        steps.back();
        await vi.waitFor(() => expect(onPop).toHaveBeenCalled());

        steps.pushState({ n: 3 }, "", "#/3");

        const kept = JSON.parse(sessionStorage.getItem("tutorial:places:/")!) as { places: { url: string }[] };
        expect(kept.places.map(({ url }) => new URL(url).hash)).toEqual(["", "#/1", "#/3"]);
        stop();
    });
});
