import { BoxHeading } from "./BoxHeading";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const bring = vi.hoisted(() => vi.fn());
vi.mock("./bringUp", () => ({ bringUp: bring }));

describe("BoxHeading", () => {
    it("brings its block to the top", () => {
        render(
            <section>
                <BoxHeading title="Pitfalls" />
            </section>,
        );
        fireEvent.click(screen.getByRole("button", { name: "Pitfalls" }));
        expect(bring).toHaveBeenCalledWith(document.querySelector("section"));
    });
});
