/** The row of up badges at the end of a subsection. */
import { OUTLINE, renderWithOutline } from "../../test/render";
import { BackToTop } from "./BackToTop";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

const IDS = ["1", "1.1", "1.1.1", "1.1.1.1", "1.1.1.1.1"];

function renderRow(onPick = () => {}) {
    return renderWithOutline(
        <div>
            {IDS.map((id) => (
                <BackToTop key={id} id={id} onPick={onPick} />
            ))}
        </div>,
        OUTLINE,
    );
}

describe("up badges", () => {
    it("has one per level, each with an up arrow, the subsection's reading s1.1", () => {
        renderRow();
        expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["↑M1", "↑L1", "↑T1", "↑S1", "↑s1.1"]);
    });

    it("shows the module in the menu and opens the lesson's page", async () => {
        const onPick = vi.fn();
        const { store } = renderRow(onPick);

        await userEvent.click(screen.getByRole("button", { name: "Back to M1" }));
        expect(store.getState().curriculum.activeNodeId).toBe("1");
        // Still the first module's page, with nothing picked.
        expect(store.getState().curriculum.selectedNodeId).toBeNull();

        await userEvent.click(screen.getByRole("button", { name: "Back to L1" }));
        expect(store.getState().curriculum.selectedPageId).toBe("1.1");
        expect(onPick).toHaveBeenCalledOnce();
    });

    it("scrolls up to the section's heading", async () => {
        const heading = document.createElement("div");
        heading.id = "1.1.1.1";
        heading.scrollIntoView = vi.fn();
        document.body.append(heading);
        renderRow();

        await userEvent.click(screen.getByRole("button", { name: "Back to S1" }));
        expect(heading.scrollIntoView).toHaveBeenCalledWith({ block: "start" });
        heading.remove();
    });
});
