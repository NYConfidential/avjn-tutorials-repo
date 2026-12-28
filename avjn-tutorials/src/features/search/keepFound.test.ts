import { keepFound, releaseFound } from "./keepFound";
import { showMatch } from "./showMatch";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./showMatch", () => ({ showMatch: vi.fn() }));

function match(): Range {
    document.body.innerHTML = '<div class="app-main"><p>a match</p></div>';
    const range = document.createRange();
    range.selectNodeContents(document.querySelector("p")!);
    return range;
}

describe("keepFound", () => {
    const highlights = new Map<string, unknown>();

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal("CSS", { highlights });
        vi.stubGlobal("Highlight", class {});
    });

    afterEach(() => {
        releaseFound();
        highlights.clear();
        vi.useRealTimers();
        vi.unstubAllGlobals();
        vi.mocked(showMatch).mockClear();
    });

    it("moves to the match once the screen holds its size, as when the keyboard has left", () => {
        const range = match();
        keepFound(range);
        vi.advanceTimersByTime(300);
        window.dispatchEvent(new Event("resize"));
        vi.advanceTimersByTime(300);
        expect(showMatch).not.toHaveBeenCalled();

        vi.advanceTimersByTime(100);
        expect(showMatch).toHaveBeenCalledExactlyOnceWith(range);

        window.dispatchEvent(new Event("resize"));
        vi.advanceTimersByTime(1000);
        expect(showMatch).toHaveBeenCalledOnce();
    });

    it("keeps the match highlighted until a tap in the lesson", () => {
        keepFound(match());
        expect(highlights.has("page-current")).toBe(true);

        vi.advanceTimersByTime(400);
        document.querySelector("p")!.click();
        expect(highlights.has("page-current")).toBe(false);
    });

    it("lets go as another search opens, without moving the page", () => {
        keepFound(match());
        releaseFound();
        vi.advanceTimersByTime(1000);
        expect(showMatch).not.toHaveBeenCalled();
        expect(highlights.has("page-current")).toBe(false);
    });
});
