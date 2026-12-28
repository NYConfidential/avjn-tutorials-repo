import { stubLayout } from "../test/content";
import { Dialog } from "./Dialog";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

let wide = false;

beforeEach(() => {
    stubLayout();
    wide = false;
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ matches: wide, media: query }) as MediaQueryList);
    // jsdom has no ":modal"; no window here is one unless it was shown so.
    const find = document.querySelector.bind(document);
    vi.spyOn(document, "querySelector").mockImplementation((selector) => (selector === "dialog:modal" ? null : find(selector)));
});

function at(open: boolean, onClose = () => {}, floating = false) {
    return (
        <>
            <button type="button">Opener</button>
            <Dialog open={open} title="Window" onClose={onClose} floating={floating} footer={<p>Foot</p>} className="extra">
                Body
            </Dialog>
        </>
    );
}

const pointer = (type: string, x: number, y: number, button = 0) =>
    Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button }), { pointerId: 1 });

describe("Dialog", () => {
    it("is modal on a phone, closing by × or a click beside it", () => {
        const onClose = vi.fn();
        const { rerender } = render(at(true, onClose, true));
        const dialog = screen.getByRole("dialog", { name: "Window" });
        expect(dialog).toHaveClass("dialog", "extra");
        expect(dialog).not.toHaveClass("floating");
        fireEvent.click(screen.getByText("Body"));
        fireEvent.click(screen.getByRole("button", { name: "Close" }));
        fireEvent.click(dialog);
        expect(onClose).toHaveBeenCalledTimes(2);
        rerender(at(false, onClose, true));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("floats on a wide screen, closing by Escape and giving focus back", () => {
        wide = true;
        const onClose = vi.fn();
        const { rerender } = render(at(false, onClose, true));
        screen.getByRole("button", { name: "Opener" }).focus();
        rerender(at(true, onClose, true));
        const dialog = screen.getByRole("dialog");
        expect(dialog).toHaveClass("floating");
        fireEvent.click(dialog);
        fireEvent.keyDown(document, { key: "a" });
        expect(onClose).not.toHaveBeenCalled();
        fireEvent.keyDown(document, { key: "Escape" });
        expect(onClose).toHaveBeenCalled();
        rerender(at(false, onClose, true));
        expect(screen.getByRole("button", { name: "Opener" })).toHaveFocus();
    });

    it("is dragged by its title bar, which stays on the screen", () => {
        wide = true;
        render(at(true, () => {}, true));
        const dialog = screen.getByRole("dialog");
        const bar = dialog.querySelector("header")!;
        bar.setPointerCapture = vi.fn();
        vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue({ left: 100, top: 100, width: 400 } as DOMRect);

        const drag = (x: number, y: number) => {
            fireEvent(bar, pointer("pointerdown", 0, 0));
            fireEvent(bar, pointer("pointermove", x, y));
            fireEvent(bar, pointer("pointerup", x, y));
        };

        fireEvent(screen.getByRole("button", { name: "Close" }), pointer("pointerdown", 0, 0));
        fireEvent(bar, pointer("pointermove", 9, 9));
        expect(dialog.style.translate).toBe("0px");
        drag(30, 20);
        expect(dialog.style.translate).toBe("30px 20px");
        drag(0, -5000);
        expect(dialog.style.translate).toBe("30px -80px");
    });
});
