import { beforeEach, describe, expect, it, vi } from "vitest";

async function load(type: string) {
    vi.resetModules();
    vi.spyOn(performance, "getEntriesByType").mockReturnValue([{ type } as unknown as PerformanceEntry]);
    return import("./reload");
}

const phone = () => vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);

beforeEach(() => {
    sessionStorage.clear();
    document.body.innerHTML = "";
});

describe("a refresh", () => {
    it("is told from other loads", async () => {
        expect((await load("reload")).reloaded).toBe(true);
        expect((await load("navigate")).reloaded).toBe(false);
    });

    it("remembers that it came from the menu on a phone", async () => {
        phone();
        document.body.innerHTML = '<nav class="app-sidebar"></nav>';
        (await load("navigate")).noteOnMenu();

        expect((await load("reload")).reloadedOnMenu).toBe(true);
    });

    it("shows the page when the menu was closed", async () => {
        phone();
        document.body.innerHTML = '<nav class="app-sidebar" hidden></nav>';
        (await load("navigate")).noteOnMenu();

        expect((await load("reload")).reloadedOnMenu).toBe(false);
    });
});
