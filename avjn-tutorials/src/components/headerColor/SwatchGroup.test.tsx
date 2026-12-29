import { stubLayout } from "../../test/content";
import { COLOR_GROUPS } from "./colorGroups";
import { SwatchGroup } from "./SwatchGroup";
import { HOLD_MS } from "./useSortHold";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const COLORS = ["#eeeeee", "#999999", "#333333"];

beforeEach(() => {
    stubLayout();
    localStorage.clear();
    Element.prototype.setPointerCapture = vi.fn();
    vi.useFakeTimers();
});

afterEach(() => void vi.useRealTimers());

function show(start = "#999999") {
    const onPick = vi.fn();
    const now = { color: start };

    function Group() {
        const [color, setColor] = useState(start);

        const pick = (next: string) => {
            onPick(next);
            setColor((now.color = next));
        };

        return (
            <SwatchGroup
                name="Grays"
                items={COLORS.map((each) => ({
                    id: each,
                    name: each,
                    look: each,
                    colors: [each],
                    pressed: color === each,
                    onPick: () => pick(each),
                }))}
                sample={color}
                colors={[color]}
                onSlide={([next]) => pick(next)}
                grid="head-colors"
                startOpen
            />
        );
    }

    const view = render(<Group />);
    return { now, onPick, view };
}

const swatches = () => within(screen.getByRole("group", { name: "Grays" })).getAllByRole("button");
const order = () => swatches().map((each) => each.dataset.item);

const slide = (name: string, value: number) =>
    fireEvent.change(screen.getByRole("slider", { name }), { target: { value: String(value) } });

/** Holds the first swatch and drags it over the last. */
function drag(hold = HOLD_MS) {
    const [first, , last] = swatches();
    document.elementFromPoint = () => last;
    fireEvent.pointerDown(first, { pointerId: 1, clientX: 0, clientY: 0, button: 0 });
    act(() => void vi.advanceTimersByTime(hold));
    fireEvent.pointerMove(first, { pointerId: 1, clientX: 50, clientY: 50 });
    fireEvent.pointerUp(first, { pointerId: 1 });
    fireEvent.click(first);
}

describe("SwatchGroup", () => {
    it("is offered at most ten colors in a family, each a valid one, none twice", () => {
        for (const { name, colors } of COLOR_GROUPS) {
            expect(colors.length, name).toBeLessThanOrEqual(10);
            expect(new Set(colors).size, name).toBe(colors.length);
            expect(
                colors.every((color) => /^#[0-9a-f]{6}$/.test(color)),
                name,
            ).toBe(true);
        }
    });

    it("moves a held swatch without picking it, keeps the order, and resets it", () => {
        const { onPick, view } = show();
        drag();
        expect(order()).toEqual(["#999999", "#333333", "#eeeeee"]);
        expect(onPick).not.toHaveBeenCalled();

        view.unmount();
        show();
        expect(order()).toEqual(["#999999", "#333333", "#eeeeee"]);
        fireEvent.click(screen.getByRole("button", { name: "Reset order" }));
        expect(order()).toEqual(COLORS);
        expect(screen.getByRole("button", { name: "Reset order" })).toBeDisabled();
    });

    it("leaves the order alone on a swipe, and picks on a tap", () => {
        const { onPick } = show();
        drag(0);
        expect(order()).toEqual(COLORS);
        expect(onPick).toHaveBeenCalledWith("#eeeeee");
    });

    it("makes the pick lighter, darker and grayer, and keeps the tapped swatch marked meanwhile", () => {
        const { now } = show("#cc3333");
        slide("Lightness", 100);
        expect(now.color).toBe("#000000");
        slide("Lightness", 0);
        // The middle is the color as picked, its hue still there after black.
        expect(now.color).toBe("#cc3333");
        slide("Saturation", -100);
        expect(now.color).toBe("#808080");

        fireEvent.click(screen.getByRole("button", { name: "#999999" }));
        slide("Lightness", 30);
        expect(screen.getByRole("button", { name: "#999999" })).toHaveAttribute("aria-pressed", "true");
    });
});
