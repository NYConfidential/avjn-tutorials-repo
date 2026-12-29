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
    const onApply = vi.fn();
    const onCancel = vi.fn();
    const now: { colors: Colors } = { colors: { ...APP, ...start } };

    function Picker() {
        const [colors, setColors] = useState(now.colors);
        return (
            <HeaderColorPicker
                open
                colors={colors}
                pending={false}
                onApply={onApply}
                onCancel={onCancel}
                onClose={onClose}
                onChange={(key, value) => {
                    now.colors = { ...now.colors, [key]: value };
                    setColors(now.colors);
                }}
            />
        );
    }

    render(<Picker />);
    return { now, onApply, onCancel, onClose };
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
    it("has Reset to white, Cancel and Close at the bottom, and Close and the × take back what wasn't applied", () => {
        const { onCancel, onClose } = open();
        expect(screen.getByRole("button", { name: "Light" })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("button", { name: "Reset to white" })).toBeEnabled();
        // Nothing to apply, so no Apply.
        expect(screen.queryByRole("button", { name: "Apply" })).not.toBeInTheDocument();
        expect(onCancel).not.toHaveBeenCalled();
        press("Cancel");
        expect(onCancel).toHaveBeenCalledTimes(1);
        expect(onClose).not.toHaveBeenCalled();
        // Both the × and Close.
        screen.getAllByRole("button", { name: "Close" }).forEach((button) => fireEvent.click(button));
        expect(onCancel).toHaveBeenCalledTimes(3);
        expect(onClose).toHaveBeenCalled();
    });

    it("opens the white default as a gradient, and keeps where a radial one starts and its size", () => {
        const { now } = open();
        expect(screen.getByRole("button", { name: "Gradient" })).toHaveAttribute("aria-pressed", "true");
        press("Radial");
        press("Middle");
        fireEvent.change(screen.getByRole("slider", { name: "Size" }), { target: { value: "70" } });
        expect(now.colors.headColor).toBe("#ffffff,#ffffff,100,0,90,rm70");
        expect(screen.getByRole("button", { name: "Middle" })).toHaveAttribute("aria-pressed", "true");
    });

    it("keeps the dark theme as it was at the first change to the light one", () => {
        const { now } = open();
        fireEvent.click(swatches("Themes of 2 Colors")[0]);
        expect(now.colors.headColor).not.toBe("");
        expect(now.colors.headDark).toBe("");
        expect(now.colors.backDark).not.toBe("auto");
        press("Reset to white");
        expect(now.colors.headColor).toBe("");
    });

    it("has sliders in the shades too, which leave a gradient one at their ends", () => {
        const { now } = open({ headColor: "#ffb347,#c8ec6a,100,0,90" });
        swatches("Shades of 2 Colors");
        const box = screen.getByText("Shades of 2 Colors", { selector: "summary" }).closest("details")!;
        const lightness = within(box).getByRole("slider", { name: "Lightness", hidden: true });
        fireEvent.change(lightness, { target: { value: "-100" } });
        const [from, to] = now.colors.headColor.split(",");
        expect(from).not.toBe(to);
        fireEvent.change(lightness, { target: { value: "0" } });
        expect(now.colors.headColor).toMatch(/^#ffb347,#c8ec6a,/);
    });

    it("sets up the dark theme apart from the light one", () => {
        const { now } = open();
        press("Dark");
        expect(screen.getByText("Shows when the app is in the dark theme.")).toBeInTheDocument();
        fireEvent.click(swatches("Themes of 2 Colors").at(-1)!);
        expect(now.colors.headDark).not.toBe("auto");
        expect(now.colors.headColor).toBe("");
    });

    it("applies ready-made gradients either way round, and the strength and fade", () => {
        const { now } = open({ headColor: "#1d5fd6,#22aa88,55,70,90" });
        press("Reverse");
        const reversed = now.colors.headColor;
        fireEvent.click(swatches("Themes of 2 Colors")[1]);
        expect(now.colors.headColor).not.toBe(reversed);
        fireEvent.click(swatches("Themes of 3 Colors")[0]);
        fireEvent.click(swatches("Themes of 3 Colors").at(-1)!);
        const picked = now.colors.headColor;
        fireEvent.change(screen.getByRole("slider", { name: "Strength" }), { target: { value: "80" } });
        fireEvent.change(screen.getByRole("slider", { name: "Fade to the end" }), { target: { value: "40" } });
        expect(now.colors.headColor).not.toBe(picked);
        expect(screen.getByText("80%")).toBeInTheDocument();
    });

    it("reverts Fine Tune to the color as it was before it", () => {
        const { now } = open({ headColor: "#1d5fd6,#22aa88,100,0,90" });
        const box = within(screen.getByText("Fine Tune", { selector: "summary" }).closest("details")!);
        const revert = box.getByRole("button", { name: "Revert", hidden: true });

        const slide = (name: string, value: string) =>
            fireEvent.change(box.getByRole("slider", { name, hidden: true }), { target: { value } });

        expect(revert).toBeDisabled();
        slide("Strength", "80");
        slide("Lightness", "40");
        expect(now.colors.headColor).not.toBe("#1d5fd6,#22aa88,100,0,90");
        fireEvent.click(revert);
        expect(now.colors.headColor).toBe("#1d5fd6,#22aa88,100,0,90");
        expect(revert).toBeDisabled();

        // A pick made outside Fine Tune is where the next Revert goes back to.
        slide("Strength", "20");
        press("Reverse");
        expect(revert).toBeDisabled();
        const reversed = now.colors.headColor;
        slide("Fade to the end", "30");
        fireEvent.click(revert);
        expect(now.colors.headColor).toBe(reversed);
    });

    it("shows a hand-picked color at full strength", () => {
        const { now } = open();
        press("Solid");
        fireEvent.click(swatches("Grays")[0]);
        expect(now.colors.headColor).toMatch(/,100,0,/);
    });

    it("paints the background, and resets both themes to white", () => {
        const { now } = open();
        press("Background");
        fireEvent.click(swatches("Themes of 2 Colors")[0]);
        fireEvent.click(swatches("Themes of 2 Colors").at(-1)!);
        expect(now.colors.backColor).not.toBe("");
        press("Reverse");
        fireEvent.click(swatches("Themes of 3 Colors")[0]);
        press("Reset to white");
        expect(now.colors.backColor).toBe("");
        press("Dark");
        fireEvent.click(swatches("Themes of 2 Colors").at(-1)!);
        expect(now.colors.backDark).not.toBe("auto");
        press("Reset to white");
        expect(now.colors.backDark).toBe("auto");
    });

    it("warns when text would be hard to read on the background", () => {
        open({ backColor: "#777777" });
        press("Background");
        expect(screen.getByText("Text may be hard to read on part of this background.")).toBeInTheDocument();
    });
});
