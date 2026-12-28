import { renderApp, stubLayout } from "../../test/content";
import { PracticePanel } from "./PracticePanel";
import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => void stubLayout());

function open(fromTop = false) {
    const onClose = vi.fn();

    const view = renderApp(
        <PracticePanel open title="Quiz: Numbers" onClose={onClose} fromTop={fromTop}>
            <p>Inside</p>
        </PracticePanel>,
    );

    return { onClose, ...view };
}

describe("PracticePanel", () => {
    it("opens as a dialog with its title, at the first question when asked to", () => {
        open(true);
        expect(screen.getByRole("dialog", { name: "Quiz: Numbers" })).toBeInTheDocument();
        expect(Element.prototype.scrollTo).toHaveBeenCalledWith({ top: 0 });
    });

    it("closes by its button, a click beside it and Escape, but not a click inside", () => {
        const { onClose } = open();
        const dialog = screen.getByRole("dialog");
        fireEvent.click(screen.getByText("Inside"));
        expect(onClose).not.toHaveBeenCalled();
        fireEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);
        fireEvent.click(dialog);
        fireEvent(dialog, new Event("cancel", { cancelable: true }));
        expect(onClose).toHaveBeenCalledTimes(3);
    });

    it("leaves Escape in a window inside it to that window", () => {
        const { onClose } = open();
        fireEvent(screen.getByText("Inside"), new Event("cancel", { bubbles: true, cancelable: true }));
        expect(onClose).not.toHaveBeenCalled();
    });

    it("closes when told to and keeps its content", () => {
        const { rerender } = open();
        rerender(
            <PracticePanel open={false} title="Quiz: Numbers" onClose={() => {}}>
                <p>Inside</p>
            </PracticePanel>,
        );
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(screen.getByText("Inside")).toBeInTheDocument();
    });
});
