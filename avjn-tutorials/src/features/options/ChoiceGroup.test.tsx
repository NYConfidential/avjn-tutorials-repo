import { ChoiceGroup } from "./ChoiceGroup";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

function show(value: "a" | "b") {
    const onChange = vi.fn();
    render(
        <ChoiceGroup
            name="Field"
            legend="Pick"
            values={["a", "b"]}
            value={value}
            usual="a"
            label={(v) => v.toUpperCase()}
            onChange={onChange}
        />,
    );
    return onChange;
}

describe("ChoiceGroup", () => {
    it("checks the value in use and reports a pick", () => {
        const onChange = show("a");
        expect(screen.getByRole("radio", { name: "A" })).toBeChecked();
        expect(screen.queryByText("Custom")).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("radio", { name: "B" }));
        expect(onChange).toHaveBeenCalledWith("b");
    });

    it("marks a value other than the usual one", () => {
        show("b");
        expect(screen.getByText("Custom")).toBeInTheDocument();
    });
});
