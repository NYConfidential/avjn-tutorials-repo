import { useKeepPlace } from "./useKeepPlace";
import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
});

const frame = () => new Promise((done) => window.requestAnimationFrame(done));

/** A lesson whose heading sits at `top` until a test moves it. */
function lesson(overflow: string) {
    document.body.innerHTML = `<main class="app-main" style="overflow-y: ${overflow}"><article><div class="node"><h3></h3></div></article></main>`;
    const pane = document.querySelector("main")!;
    pane.getBoundingClientRect = () => ({ top: 0 }) as DOMRect;
    const at = { top: 40 };
    document.querySelector("h3")!.getBoundingClientRect = () => ({ top: at.top, bottom: at.top + 20 }) as DOMRect;
    renderHook(() => useKeepPlace({ current: document.querySelector("article") }));
    return { pane, at };
}

async function read() {
    document.dispatchEvent(new Event("scroll"));
    await frame();
}

function turn(width: number) {
    vi.stubGlobal("innerWidth", width);
    window.dispatchEvent(new Event("resize"));
}

describe("useKeepPlace", () => {
    it("brings the heading being read back to where it was after a change of width", async () => {
        const { pane, at } = lesson("auto");
        await read();

        at.top = 240;
        turn(500);

        expect(pane.scrollTop).toBe(200);
    });

    it("scrolls the window on a phone", async () => {
        const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
        const { at } = lesson("visible");
        await read();

        at.top = 100;
        turn(500);

        expect(scrollBy).toHaveBeenCalledWith(0, 60);
    });

    it("moves nothing when only the height changes", async () => {
        const { pane, at } = lesson("auto");
        await read();

        at.top = 240;
        window.dispatchEvent(new Event("resize"));

        expect(pane.scrollTop).toBe(0);
    });
});
