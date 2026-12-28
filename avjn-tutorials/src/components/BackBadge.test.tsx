import { BackBadge } from "./BackBadge";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

describe("BackBadge", () => {
    it("names where it goes back to, or only closes", () => {
        const onClick = vi.fn();
        render(
            <>
                <BackBadge to="s1" onClick={onClick} />
                <BackBadge onClick={onClick} />
            </>,
        );
        fireEvent.click(screen.getByRole("button", { name: "Back to s1" }));
        fireEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(onClick).toHaveBeenCalledTimes(2);
    });
});
