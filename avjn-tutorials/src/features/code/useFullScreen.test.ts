import { useFullScreen } from "./useFullScreen";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const step = { dismiss: vi.fn(), release: vi.fn() };
let close = () => {};
vi.mock("../navigation/history", () => ({
    openOverlay: (next: () => void) => {
        close = next;
        return step;
    },
}));

beforeEach(() => {
    step.dismiss.mockClear();
    step.release.mockClear();
});

describe("useFullScreen", () => {
    it("opens as a step of the history, and closes when that step is left", () => {
        const { result, unmount } = renderHook(() => useFullScreen());

        act(() => result.current.show());
        expect(result.current.open).toBe(true);

        act(() => result.current.dismiss());
        expect(step.dismiss).toHaveBeenCalledOnce();

        act(() => close());
        expect(result.current.open).toBe(false);
        unmount();
        expect(step.release).not.toHaveBeenCalled();
    });

    it("lets the step go when the box leaves the page with its view open", () => {
        const { result, unmount } = renderHook(() => useFullScreen());
        act(() => result.current.show());

        unmount();

        expect(step.release).toHaveBeenCalledOnce();
    });
});
