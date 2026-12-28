import { ShareButton } from "./ShareButton";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const copy = vi.hoisted(() => vi.fn());
vi.mock("./copyText", () => ({ copyText: copy }));

afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

async function press() {
    render(<ShareButton label="Share" title="App" url="https://example.com/" />);
    await act(async () => void fireEvent.click(screen.getByRole("button")));
    return screen.getByRole("button");
}

describe("ShareButton", () => {
    it("opens the share sheet where there is one", async () => {
        const share = vi.fn(async () => {});
        vi.stubGlobal("navigator", { share });
        expect(await press()).toHaveTextContent("Share");
        expect(share).toHaveBeenCalledWith({ title: "App", url: "https://example.com/" });
    });

    it("does nothing when the reader closes the sheet", async () => {
        copy.mockClear();
        vi.stubGlobal("navigator", { share: () => Promise.reject(new DOMException("closed", "AbortError")) });
        expect(await press()).toHaveTextContent("Share");
        expect(copy).not.toHaveBeenCalled();
    });

    it.each([
        ["there is no sheet", {}, true, "Link copied"],
        ["the sheet fails", { share: () => Promise.reject(new Error("no")) }, true, "Link copied"],
        ["copying fails too", {}, false, "Couldn’t copy. The link is https://example.com/"],
    ])("copies the link when %s", async (_when, navigator, worked, message) => {
        vi.useFakeTimers();
        vi.stubGlobal("navigator", navigator);
        copy.mockResolvedValue(worked);
        const button = await press();
        expect(button.textContent).toBe(message);
        act(() => void vi.advanceTimersByTime(4000));
        expect(button.textContent).toBe("Share");
    });
});
