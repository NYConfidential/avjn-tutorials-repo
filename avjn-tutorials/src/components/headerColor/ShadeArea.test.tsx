import { ShadeArea } from "./ShadeArea";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";

function open(start = "#804040") {
    const now = { color: start };

    function Area() {
        const [color, setColor] = useState(start);
        return <ShadeArea value={color} onChange={(next) => setColor((now.color = next))} />;
    }

    render(<Area />);
    return { now, square: screen.getByRole("slider", { name: "Shade" }) };
}

describe("ShadeArea", () => {
    it("gets richer to the right and brighter upwards with the arrows", () => {
        const { now, square } = open();
        expect(square).toHaveAttribute("aria-valuetext", "Richness 50%, brightness 50%");
        fireEvent.keyDown(square, { key: "ArrowRight" });
        fireEvent.keyDown(square, { key: "ArrowUp" });
        expect(square).toHaveAttribute("aria-valuetext", "Richness 52%, brightness 52%");
        fireEvent.keyDown(square, { key: "ArrowLeft" });
        fireEvent.keyDown(square, { key: "ArrowDown" });
        expect(square).toHaveAttribute("aria-valuetext", "Richness 50%, brightness 50%");
        const before = now.color;
        fireEvent.keyDown(square, { key: "a" });
        expect(now.color).toBe(before);
    });

    it("turns the hue with the strip under it", () => {
        const { now } = open("#ff0000");
        fireEvent.change(screen.getByRole("slider", { name: "Hue" }), { target: { value: "120" } });
        expect(now.color).toBe("#00ff00");
    });
});

describe("ShadeArea under a finger", () => {
    it("takes the color where it is touched, at once", () => {
        const { now, square } = open();
        const before = now.color;
        square.setPointerCapture = () => {};
        square.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
        // jsdom has no pointer events of its own.
        fireEvent(square, new MouseEvent("pointerdown", { bubbles: true, clientX: 90, clientY: 10 }));
        expect(now.color).not.toBe(before);
    });
});
