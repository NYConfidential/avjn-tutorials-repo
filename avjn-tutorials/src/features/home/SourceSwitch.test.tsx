import { SourceSwitch } from "./SourceSwitch";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

describe("SourceSwitch", () => {
    it("shows the source in use and reports the other", () => {
        const onChange = vi.fn();
        render(<SourceSwitch useApi onChange={onChange} />);
        expect(screen.getByRole("button", { name: "API" })).toHaveAttribute("aria-pressed", "true");
        fireEvent.click(screen.getByRole("button", { name: "Static" }));
        fireEvent.click(screen.getByRole("button", { name: "API" }));
        expect(onChange.mock.calls).toEqual([[false], [true]]);
    });
});
