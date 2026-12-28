import { FilterChoice } from "./FilterChoice";
import { FilterDropdowns } from "./FilterDropdowns";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

function show() {
    const onChange = vi.fn();
    render(
        <FilterDropdowns
            filters={[
                {
                    name: "Matching",
                    summary: "Contains",
                    picked: ["Contains"],
                    children: (
                        <>
                            <FilterChoice checked={false} onChange={onChange}>
                                Case sensitive
                            </FilterChoice>
                            <FilterChoice group="part" checked disabled onChange={onChange}>
                                Whole word
                            </FilterChoice>
                        </>
                    ),
                },
                { name: "Look in", summary: "All", picked: [], children: <p>Places</p> },
            ]}
        />,
    );
    return onChange;
}

const drop = (name: string) => screen.getByRole("button", { name });

describe("FilterDropdowns", () => {
    it("opens one drop-down at a time and reports a tick", () => {
        const onChange = show();
        fireEvent.click(drop("Matching: Contains"));
        fireEvent.click(screen.getByRole("checkbox", { name: "Case sensitive" }));
        expect(onChange).toHaveBeenCalledWith(true);
        expect(screen.getByRole("radio", { name: "Whole word" })).toBeDisabled();
        fireEvent.click(drop("Look in: All"));
        expect(screen.getByText("Places")).toBeInTheDocument();
        expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
        fireEvent.click(drop("Look in: All"));
        expect(screen.queryByText("Places")).not.toBeInTheDocument();
    });

    it("closes on Escape or a tap outside, not inside", () => {
        show();
        fireEvent.click(drop("Look in: All"));
        fireEvent.pointerDown(screen.getByText("Places"));
        fireEvent.keyDown(document, { key: "a" });
        expect(screen.getByText("Places")).toBeInTheDocument();
        fireEvent.keyDown(document, { key: "Escape" });
        expect(screen.queryByText("Places")).not.toBeInTheDocument();
        fireEvent.click(drop("Look in: All"));
        fireEvent.pointerDown(document.body);
        expect(screen.queryByText("Places")).not.toBeInTheDocument();
    });
});
