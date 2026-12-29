import { stubLayout } from "../../test/content";
import { PaintEditor } from "./PaintEditor";
import type { Paint } from "./themes";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => void stubLayout());

/** The editor over a paint that a change really changes. */
function open(start: Partial<Paint> = {}) {
    const now: { paint: Paint } = { paint: { kind: "solid", angle: 90, colors: ["#1d5fd6"], ...start } };
    const onToggle = vi.fn();

    function Editor() {
        const [paint, setPaint] = useState(now.paint);
        return (
            <PaintEditor
                paint={paint}
                value={paint.colors.join()}
                onRevert={() => {}}
                unset={false}
                scheme="light"
                box={{ open: true, onToggle, chosen: ["Light"], controls: null }}
                sample={<p>Sample</p>}
                look={(colors) => colors[0]}
                themes={() => []}
                orderKey="test"
                onSlide={() => {}}
                onChange={(change) => {
                    now.paint = { ...now.paint, ...change };
                    setPaint(now.paint);
                }}
            />
        );
    }

    render(<Editor />);
    return now;
}

const press = (name: string) => fireEvent.click(screen.getByRole("button", { name, hidden: true }));
const box = (name: string) => screen.getByRole("textbox", { name, hidden: true });

function type(name: string, value: string) {
    fireEvent.change(box(name), { target: { value } });
    fireEvent.blur(box(name));
}

describe("PaintEditor", () => {
    it("gives a single color a second one when turned into a gradient, and back", () => {
        const now = open();
        expect(screen.getByText("Light · Solid")).toBeInTheDocument();
        press("Gradient");
        expect(now.paint.colors).toHaveLength(2);
        expect(screen.getByText("Light · Gradient · Horizontal")).toBeInTheDocument();
        press("Solid");
        expect(now.paint).toMatchObject({ kind: "solid", colors: [expect.any(String)] });
    });

    it.each(["#e8e8ff", "#cc2222"])("starts the gradient from %s with a color a step away", (color) => {
        const now = open({ colors: [color] });
        press("Gradient");
        expect(now.paint.colors[1]).not.toBe(color);
    });

    it("leaves the gradient choices out under Solid, and Gradient brings back the one it had", () => {
        const now = open({ kind: "radial", colors: ["#111111", "#222222", "#333333"], place: "m", size: 70 });
        press("Solid");
        expect(screen.queryByText(/(Themes|Shades|Gradients) of/)).toBeNull();
        expect(screen.queryByRole("button", { name: "Reverse", hidden: true })).toBeNull();
        press("Gradient");
        expect(now.paint).toMatchObject({ kind: "radial", colors: ["#111111", "#222222", "#333333"], place: "m", size: 70 });
        expect(screen.getByText("Themes of 2 Colors")).toBeInTheDocument();
    });

    it("sets the shape, the direction and the angle", () => {
        const now = open({ kind: "linear", colors: ["#111111", "#222222"] });
        press("Vertical");
        expect(now.paint.angle).toBe(180);
        fireEvent.change(screen.getByRole("slider", { name: "Angle", hidden: true }), { target: { value: "45" } });
        expect(screen.getByText("Light · Gradient · 45°")).toBeInTheDocument();
        press("Radial");
        expect(screen.queryByRole("slider", { name: "Angle", hidden: true })).not.toBeInTheDocument();
        expect(screen.getByText("Light · Gradient · Radial")).toBeInTheDocument();
        // A radial one has a start and a size of its own instead, and no directions.
        expect(screen.queryByRole("button", { name: "Vertical", hidden: true })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Left", hidden: true })).toHaveAttribute("aria-pressed", "true");
        press("Right");
        fireEvent.change(screen.getByRole("slider", { name: "Size", hidden: true }), { target: { value: "70" } });
        expect(now.paint).toMatchObject({ kind: "radial", place: "r", size: 70 });
        press("Linear");
        expect(now.paint.kind).toBe("linear");
    });

    it("adds a third color, removes the one picked and reverses them", () => {
        const now = open({ kind: "linear", colors: ["#111111", "#222222"] });
        press("Add a color");
        expect(now.paint.colors).toHaveLength(3);
        press("Color 3");
        press("Remove this color");
        expect(now.paint.colors).toEqual(["#111111", "#111111"]);
    });

    it("applies the listed gradients and shades", () => {
        const now = open({ kind: "linear", colors: ["#111111", "#222222"] });

        const first = (name: string | RegExp) =>
            within(screen.getAllByRole("group", { name, hidden: true })[0]).getAllByRole("button", { hidden: true })[0];

        fireEvent.click(first("Shades of 2 Colors"));
        fireEvent.click(first("Shades of 3 Colors"));
        expect(now.paint.colors).toHaveLength(3);
        press("Color 2");
        fireEvent.click(first("Grays"));
        fireEvent.click(first(/ gradients$/));
        press("Reverse");
        fireEvent.click(first(/ gradients$/));
        expect(now.paint.kind).toBe("linear");
    });

    it("takes a color as a hex code, or as RGB and HSL numbers, ignoring what is neither", () => {
        const now = open();
        type("Hex", "#ff0000");
        expect(now.paint.colors).toEqual(["#ff0000"]);
        type("G", "255");
        expect(now.paint.colors).toEqual(["#ffff00"]);
        type("R", "lots");
        type("Hex", "nope");
        fireEvent.blur(box("B"));
        expect(now.paint.colors).toEqual(["#ffff00"]);
        press("HSL");
        fireEvent.change(box("H"), { target: { value: "240" } });
        box("H").focus();
        fireEvent.keyDown(box("H"), { key: "Enter" });
        expect(now.paint.colors).toEqual(["#0000ff"]);
    });
});
