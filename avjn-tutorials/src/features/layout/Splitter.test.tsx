import { Splitter } from "./Splitter";
import { SIDEBAR_MIN, sidebarMax } from "./useSidebarWidth";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

function show(width = 300) {
    const onResize = vi.fn();
    render(<Splitter width={width} onResize={onResize} controls="menu" />);
    return { onResize, handle: screen.getByRole("separator", { name: "Resize contents menu" }) };
}

const pointer = (type: string, clientX: number, button = 0) =>
    Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true, clientX, button }), { pointerId: 1 });

describe("Splitter", () => {
    it("moves by the arrows, and to the limits by Home and End", () => {
        const { onResize, handle } = show();
        for (const key of ["ArrowLeft", "ArrowRight", "Home", "End", "x"]) {
            fireEvent.keyDown(handle, { key });
        }
        expect(onResize.mock.calls).toEqual([[284], [316], [SIDEBAR_MIN], [sidebarMax()]]);
    });

    it("is dragged with the main button, from the width on screen", () => {
        const { onResize, handle } = show();
        handle.setPointerCapture = vi.fn();
        fireEvent(handle, pointer("pointerdown", 100, 2));
        fireEvent(handle, pointer("pointermove", 150));
        expect(onResize).not.toHaveBeenCalled();

        fireEvent(handle, pointer("pointerdown", 100));
        expect(document.body).toHaveClass("resizing");
        fireEvent(handle, pointer("pointermove", 150));
        expect(onResize).toHaveBeenLastCalledWith(350);
        fireEvent(handle, pointer("pointerup", 150));
        fireEvent(handle, pointer("pointermove", 200));
        expect(onResize).toHaveBeenCalledTimes(1);
        expect(document.body).not.toHaveClass("resizing");
    });
});
