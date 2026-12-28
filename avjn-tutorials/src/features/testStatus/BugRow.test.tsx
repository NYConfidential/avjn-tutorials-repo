import { BugRow } from "./BugRow";
import { noteTestRun } from "./testStatus";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

describe("BugRow", () => {
    it("approves the fix by copying the words and opening the chat", () => {
        const open = vi.spyOn(window, "open").mockReturnValue(null);
        noteTestRun(1, true);
        render(<BugRow />);
        fireEvent.click(screen.getByRole("button", { name: "OK" }));
        expect(open).toHaveBeenCalledWith(expect.stringContaining("claude.ai"), "_blank", "noopener");
        expect(screen.getByText(/copied\. Paste it in the chat\./)).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(screen.getByText("Bug found, approve fix?")).toBeInTheDocument();
    });

    it("can be put off", () => {
        noteTestRun(2, true);
        render(<BugRow />);
        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
        expect(localStorage.getItem("tutorial:bug-answered")).toBe("2");
    });
});
