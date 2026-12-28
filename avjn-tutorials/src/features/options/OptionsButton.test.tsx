import { OptionsButton } from "./OptionsButton";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const refreshed = vi.hoisted(() => ({ value: false }));
vi.mock("../../app/updateCheck", () => ({
    get openedByRefresh() {
        return refreshed.value;
    },
}));
vi.mock("./OptionsDialog", () => ({
    OptionsDialog: ({ open, onClose }: { open: boolean; onClose: () => void }) =>
        open ? (
            <button type="button" onClick={onClose}>
                Options window
            </button>
        ) : null,
}));
vi.mock("./ViewerDialog", () => ({
    ViewerDialog: ({ viewer, onClose }: { viewer: string; onClose: () => void }) => (
        <button type="button" onClick={onClose}>
            {viewer}
        </button>
    ),
}));

describe("OptionsButton", () => {
    it("loads and opens the window on a press, and closes it", async () => {
        render(<OptionsButton />);
        expect(screen.queryByText("Options window")).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Options" }));
        fireEvent.click(await screen.findByRole("button", { name: "Options window" }));
        expect(screen.queryByText("Options window")).not.toBeInTheDocument();
    });

    it("shows the update history first after a refresh for an update", async () => {
        refreshed.value = true;
        render(<OptionsButton />);
        fireEvent.click(await screen.findByRole("button", { name: "history" }));
        expect(screen.queryByRole("button", { name: "history" })).not.toBeInTheDocument();
    });
});
