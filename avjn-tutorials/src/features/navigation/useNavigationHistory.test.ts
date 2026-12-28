import { renderStoreHook } from "../../test/hooks";
import { useNavigationHistory } from "./useNavigationHistory";
import { describe, expect, it, vi } from "vitest";

const stop = vi.fn();
const start = vi.fn(() => stop);
vi.mock("./history", () => ({ startHistory: () => start() }));

describe("useNavigationHistory", () => {
    it("follows the history while the app is up", () => {
        const { rerender, unmount } = renderStoreHook(() => useNavigationHistory());
        rerender();
        expect(start).toHaveBeenCalledOnce();

        unmount();
        expect(stop).toHaveBeenCalledOnce();
    });
});
