import { Slider } from "./Slider";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

/** A slider 222px wide, so that the knob's middle goes from 11 to 211. */
function show(value: number) {
    const onChange = vi.fn();
    render(<Slider label="Size" min={0} max={200} value={value} usual={100} onChange={onChange} />);
    const slider = screen.getByRole("slider", { name: "Size" });
    slider.getBoundingClientRect = () => ({ left: 0, width: 222 }) as DOMRect;

    const tap = (clientX: number) => {
        fireEvent.pointerDown(slider, { clientX });
        fireEvent.pointerUp(slider, { clientX });
    };

    return { slider, onChange, tap };
}

test("A double tap on the knob puts the default back", () => {
    const { slider, onChange, tap } = show(150);
    expect(slider).toHaveClass("marked");

    tap(161);
    expect(onChange).not.toHaveBeenCalled();
    tap(161);
    expect(onChange).toHaveBeenCalledWith(100);
});

test("Two taps away from the knob, or a single one on it, leave the value", () => {
    const { onChange, tap } = show(150);
    tap(20);
    tap(20);
    tap(161);
    expect(onChange).not.toHaveBeenCalled();
});
