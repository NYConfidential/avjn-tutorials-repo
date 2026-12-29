import { stubLayout } from "../../test/content";
import { ColorChoices } from "./ColorChoices";
import { COLOR_GROUPS } from "./colorGroups";
import { HOLD_MS } from "./useHold";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const COLORS = ["#eeeeee", "#999999", "#333333"];

beforeEach(() => {
    stubLayout();
    localStorage.clear();
    Element.prototype.setPointerCapture = vi.fn();
    vi.useFakeTimers();
});

afterEach(() => void vi.useRealTimers());

function show(current = "#999999") {
    const onPick = vi.fn();
    const view = render(<ColorChoices name="Grays" colors={COLORS} current={current} onPick={onPick} />);
    return { onPick, view };
}

const swatches = () => within(screen.getByRole("group", { name: "Grays" })).getAllByRole("button");
const order = () => swatches().map((each) => each.dataset.color);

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

describe("the color groups", () => {
    it("hold at most ten colors, each a valid one, none twice", () => {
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

    it("makes the color lighter or darker", () => {
        const { onPick } = show();
        fireEvent.change(screen.getByRole("slider", { name: "Lighter or darker" }), { target: { value: "100" } });
        expect(onPick).toHaveBeenCalledWith("#000000");
    });
});
