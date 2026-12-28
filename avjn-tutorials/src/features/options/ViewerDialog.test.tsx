import { stubLayout } from "../../test/content";
import { ViewerDialog } from "./ViewerDialog";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./InstructionsPanel", () => ({ InstructionsPanel: () => <p>The rules</p> }));
vi.mock("./UpdateHistoryPanel", () => ({ UpdateHistoryPanel: () => <p>The updates</p> }));

beforeEach(() => void stubLayout());

describe("ViewerDialog", () => {
    it.each([
        ["instructions", "Instructions", "The rules"],
        ["history", "Update history", "The updates"],
    ] as const)("shows %s in a window of its own", (viewer, title, text) => {
        const onClose = vi.fn();
        render(<ViewerDialog viewer={viewer} onClose={onClose} />);
        expect(screen.getByRole("dialog", { name: title })).toHaveTextContent(text);
        // The history has no × of its own, only the button below.
        const buttons = screen.getAllByRole("button", { name: "Close" });
        expect(buttons).toHaveLength(viewer === "history" ? 1 : 2);
        fireEvent.click(buttons.at(-1)!);
        expect(onClose).toHaveBeenCalled();
    });

    it("is closed with nothing to show", () => {
        render(<ViewerDialog viewer={null} onClose={() => {}} />);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
});
