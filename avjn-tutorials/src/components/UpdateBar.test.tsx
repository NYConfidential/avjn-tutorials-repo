import { stubObservers } from "../test/hooks";
import { UpdateBar } from "./UpdateBar";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const update = vi.hoisted(() => ({ pending: false, notice: null as string | null, refresh: vi.fn() }));
vi.mock("../app/updateCheck", () => ({
    updatePending: () => update.pending,
    shownNotice: () => update.notice,
    subscribeToUpdate: () => () => {},
    refreshForUpdate: update.refresh,
}));

beforeEach(() => {
    stubObservers();
    update.pending = false;
    update.notice = null;
    return () => vi.unstubAllGlobals();
});

describe("UpdateBar", () => {
    it("shows nothing when the app is up to date", () => {
        expect(render(<UpdateBar />).container).toBeEmptyDOMElement();
    });

    it("offers a refresh for a newer version", () => {
        update.pending = true;
        render(<UpdateBar />);
        fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
        expect(update.refresh).toHaveBeenCalled();
    });

    it("shows a notice in a window's copy without a button", () => {
        update.notice = "Bug found";
        render(<UpdateBar inDialog />);
        expect(screen.getByRole("status")).toHaveTextContent("Bug found");
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
});
