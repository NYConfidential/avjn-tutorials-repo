import { InstructionsPanel } from "./InstructionsPanel";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("InstructionsPanel", () => {
    it("shows the rules as headings and bullets, or as the files' JSON", () => {
        const { container } = render(<InstructionsPanel />);
        expect(screen.getByRole("heading", { name: "Working style" })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Top rule" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Copy text" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "View text" })).toHaveAttribute("aria-pressed", "true");

        fireEvent.click(screen.getByRole("button", { name: "View JSON" }));
        const json = container.querySelector(".instructions-json")!;
        expect(JSON.parse(json.textContent!)).toHaveProperty("workingStyle");
        expect(screen.getByRole("button", { name: "Copy JSON" })).toBeInTheDocument();
    });
});
