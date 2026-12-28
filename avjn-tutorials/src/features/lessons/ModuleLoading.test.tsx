import { ModuleLoading, WAKING_AFTER_MS } from "./ModuleLoading";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ chosen: false }));
vi.mock("../../app/data/source", () => ({ apiChosen: () => api.chosen }));

afterEach(() => vi.useRealTimers());

describe("ModuleLoading", () => {
    it.each([
        [false, "Loading Basics…"],
        [true, "Loading Basics… The server is waking up."],
    ])("after a long wait with the API chosen: %s", (chosen, text) => {
        vi.useFakeTimers();
        api.chosen = chosen;
        render(<ModuleLoading title="Basics" />);
        expect(screen.getByRole("status")).toHaveTextContent("Loading Basics…");
        act(() => void vi.advanceTimersByTime(WAKING_AFTER_MS));
        expect(screen.getByRole("status").textContent).toBe(text);
    });
});
