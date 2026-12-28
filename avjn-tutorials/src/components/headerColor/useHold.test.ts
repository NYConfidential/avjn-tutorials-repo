import { HOLD_MS, useHold } from "./useHold";
import { act, fireEvent, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const pick = vi.fn();

function Control({ mouse }: { mouse?: boolean }) {
    return createElement("div", useHold<HTMLDivElement>(pick, mouse));
}

function control(mouse = false) {
    pick.mockClear();
    const element = render(createElement(Control, { mouse })).container.firstElementChild as HTMLDivElement;
    element.setPointerCapture = vi.fn();

    /** jsdom has no pointer events of its own. */
    const pointer = (type: string, x: number, y: number, pointerType = "touch") => {
        const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: y });
        Object.assign(event, { pointerId: 1, pointerType });
        act(() => void element.dispatchEvent(event));
    };

    const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
    return { element, pointer, wait };
}

describe("useHold", () => {
    it("takes a finger only after a short hold, then follows it", () => {
        const { element, pointer, wait } = control();

        pointer("pointerdown", 10, 10);
        expect(pick).not.toHaveBeenCalled();
        wait(HOLD_MS);
        pointer("pointermove", 50, 10);

        expect(pick.mock.calls.map(([x]) => x)).toEqual([10, 50]);
        expect(element).toHaveAttribute("data-holding");
        expect(fireEvent.touchMove(element)).toBe(false);
        pointer("pointerup", 50, 10);
        expect(element).not.toHaveAttribute("data-holding");
    });

    it("lets a swipe scroll the window", () => {
        const { element, pointer, wait } = control();

        pointer("pointerdown", 10, 10);
        pointer("pointermove", 10, 40);
        wait(HOLD_MS);

        expect(pick).not.toHaveBeenCalled();
        expect(fireEvent.touchMove(element)).toBe(true);
    });

    it("moves straight to a double tap", () => {
        const { pointer } = control();

        for (let tap = 0; tap < 2; tap++) {
            pointer("pointerdown", 20, 20);
            pointer("pointerup", 20, 20);
        }

        expect(pick).toHaveBeenCalledOnce();
    });

    it("takes a mouse at once, but only where asked to", () => {
        control().pointer("pointerdown", 5, 5, "mouse");
        expect(pick).not.toHaveBeenCalled();

        control(true).pointer("pointerdown", 5, 5, "mouse");
        expect(pick).toHaveBeenCalledOnce();
    });
});
