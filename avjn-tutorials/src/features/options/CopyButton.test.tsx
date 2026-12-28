import { CopyButton } from "./CopyButton";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const copy = vi.hoisted(() => vi.fn());
vi.mock("./copyText", () => ({ copyText: copy }));

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("CopyButton", () => {
    it.each([
        [true, "Copied"],
        [false, "Couldn’t copy"],
    ])("says for a moment whether copying worked (%s)", async (worked, message) => {
        copy.mockResolvedValue(worked);
        render(<CopyButton label="Copy it" text="hello" />);
        await act(async () => void fireEvent.click(screen.getByRole("button")));
        expect(screen.getByRole("button")).toHaveTextContent(message);
        expect(screen.getByRole("status")).toHaveTextContent(message);
        act(() => void vi.advanceTimersByTime(4000));
        expect(screen.getByRole("button")).toHaveTextContent("Copy it");
    });

    it("fetches the text at the press", async () => {
        copy.mockResolvedValue(true);
        render(<CopyButton label="Copy it" text={async () => "fetched"} />);
        await act(async () => void fireEvent.click(screen.getByRole("button")));
        expect(copy).toHaveBeenLastCalledWith("fetched", screen.getByRole("button"));
    });
});
