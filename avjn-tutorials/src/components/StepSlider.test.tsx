import { StepSlider } from "./StepSlider";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

function show(value: number) {
    const onChange = vi.fn();
    render(
        <StepSlider
            id="s"
            label="Size"
            min={50}
            max={150}
            step={10}
            value={value}
            onChange={onChange}
            lessLabel="Smaller"
            moreLabel="Larger"
            shown={`${value}%`}
        />,
    );
    return onChange;
}

const button = (name: string) => screen.getByRole("button", { name });

describe("StepSlider", () => {
    it("moves a step by its buttons or to where it is dragged", () => {
        const onChange = show(100);
        fireEvent.click(button("Smaller"));
        fireEvent.click(button("Larger"));
        fireEvent.change(screen.getByRole("slider", { name: "Size" }), { target: { value: "130" } });
        expect(onChange.mock.calls).toEqual([[90], [110], [130]]);
        expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "100%");
    });

    it.each([
        [50, "Smaller"],
        [150, "Larger"],
    ])("stops at %i", (value, name) => {
        show(value);
        expect(button(name)).toBeDisabled();
    });
});
