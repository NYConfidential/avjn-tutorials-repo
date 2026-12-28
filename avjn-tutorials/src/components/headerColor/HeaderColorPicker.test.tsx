import type { ColorKey, FontChoices } from "../../features/settings/fontSettingsSlice";
import { stubLayout } from "../../test/content";
import { HeaderColorPicker } from "./HeaderColorPicker";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => void stubLayout());

type Colors = Pick<FontChoices, ColorKey>;

const APP: Colors = { headColor: "", backColor: "", headDark: "auto", backDark: "auto" };

/** The picker over colors that a change really changes. */
function open(start: Partial<Colors> = {}) {
    const onClose = vi.fn();
    const now: { colors: Colors } = { colors: { ...APP, ...start } };

    function Picker() {
        const [colors, setColors] = useState(now.colors);
        return (
            <HeaderColorPicker
                open
                colors={colors}
                onClose={onClose}
                onChange={(key, value) => {
                    now.colors = { ...now.colors, [key]: value };
                    setColors(now.colors);
                }}
            />
        );
    }

    render(<Picker />);
    return { now, onClose };
}

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const group = (name: string) => within(screen.getByRole("group", { name, hidden: true }));
/** A box's swatches, opening it first: a closed one makes none. */
function swatches(name: string) {
    const details = screen.getByText(name, { selector: "summary" }).closest("details")!;

    if (!details.open) {
        act(() => {
            details.open = true;
            fireEvent(details, new Event("toggle"));
        });
    }

    return group(name).getAllByRole("button", { hidden: true });
}

describe("HeaderColorPicker", () => {
    it("starts on the light headings in the app's own blue, with nothing to reset", () => {
        const { onClose } = open();
        expect(screen.getByRole("button", { name: "Light" })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("button", { name: "Reset to Blue" })).toBeDisabled();
        fireEvent.click(screen.getAllByRole("button", { name: "Close" }).at(-1)!);
        expect(onClose).toHaveBeenCalled();
    });

    it("keeps the dark theme as it was at the first change to the light one", () => {
        const { now } = open();
        fireEvent.click(swatches("Themes of 2 colors")[1]);
        expect(now.colors.headColor).not.toBe("");
        expect(now.colors.headDark).toBe("");
        expect(now.colors.backDark).not.toBe("auto");
        press("Reset to Blue");
        expect(now.colors.headColor).toBe("");
    });

    it("sets up the dark theme apart from the light one", () => {
        const { now } = open();
        press("Dark");
        expect(screen.getByText("Shows when the app is in the dark theme.")).toBeInTheDocument();
        fireEvent.click(swatches("Themes of 2 colors").at(-1)!);
        expect(now.colors.headDark).not.toBe("auto");
        expect(now.colors.headColor).toBe("");
    });

    it("applies ready-made gradients either way round, and the strength and fade", () => {
        const { now } = open({ headColor: "#1d5fd6,#22aa88,55,70,90" });
        press("Reverse");
        const reversed = now.colors.headColor;
        fireEvent.click(swatches("Themes of 2 colors")[1]);
        expect(now.colors.headColor).not.toBe(reversed);
        fireEvent.click(swatches("Themes of 3 colors")[0]);
        fireEvent.click(swatches("Themes of 3 colors").at(-1)!);
        const picked = now.colors.headColor;
        fireEvent.change(screen.getByRole("slider", { name: "Strength" }), { target: { value: "80" } });
        fireEvent.change(screen.getByRole("slider", { name: "Fade to the end" }), { target: { value: "40" } });
        expect(now.colors.headColor).not.toBe(picked);
        expect(screen.getByText("80%")).toBeInTheDocument();
    });

    it("shows a hand-picked color at full strength", () => {
        const { now } = open();
        press("Solid");
        fireEvent.click(group("Your shades").getAllByRole("button", { hidden: true })[0]);
        expect(now.colors.headColor).toMatch(/,100,0,/);
    });

    it("paints the background, resetting to White in the light theme and Black in the dark", () => {
        const { now } = open();
        press("Background");
        expect(screen.getByRole("button", { name: "Reset to White" })).toBeDisabled();
        fireEvent.click(swatches("Themes of 2 colors")[0]);
        fireEvent.click(swatches("Themes of 2 colors").at(-1)!);
        expect(now.colors.backColor).not.toBe("");
        press("Reverse");
        fireEvent.click(swatches("Themes of 3 colors")[0]);
        press("Reset to White");
        expect(now.colors.backColor).toBe("");
        press("Dark");
        expect(screen.getByRole("button", { name: "Reset to Black" })).toBeInTheDocument();
        fireEvent.click(swatches("Themes of 2 colors").at(-1)!);
        expect(now.colors.backDark).not.toBe("auto");
    });

    it("warns when text would be hard to read on the background", () => {
        open({ backColor: "#777777" });
        press("Background");
        expect(screen.getByText("Text may be hard to read on part of this background.")).toBeInTheDocument();
    });
});
