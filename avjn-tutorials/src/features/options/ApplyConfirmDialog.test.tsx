import { appStore, renderApp, stubLayout } from "../../test/content";
import { showExamplesChanged } from "../settings/fontSettingsSlice";
import { ApplyConfirmDialog, SetDefaultConfirmDialog } from "./ApplyConfirmDialog";
import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => void stubLayout());

function changed() {
    const store = appStore();
    store.dispatch(showExamplesChanged(!store.getState().fontSettings.current.showExamples));
    return store;
}

describe("ApplyConfirmDialog", () => {
    it.each([
        ["OK", true],
        ["Cancel", false],
    ])("lists what will change; %s keeps or undoes it", (name, kept) => {
        const store = changed();
        const value = store.getState().fontSettings.current.showExamples;
        const onClose = vi.fn();
        renderApp(<ApplyConfirmDialog open tab="app" onClose={onClose} />, store);
        expect(screen.getByRole("listitem")).toHaveTextContent("Show examples:");
        fireEvent.click(screen.getByRole("button", { name }));
        expect(onClose).toHaveBeenCalled();
        const { current, applied } = store.getState().fontSettings;
        expect(current.showExamples).toBe(kept ? value : !value);
        expect(applied.showExamples).toBe(current.showExamples);
    });

    it("says when only the defaults changed", () => {
        renderApp(<ApplyConfirmDialog open tab="app" onClose={() => {}} />, appStore());
        expect(screen.getByText(/Only your saved defaults/)).toBeInTheDocument();
    });
});

describe("SetDefaultConfirmDialog", () => {
    it("saves the tab's settings on OK", () => {
        const store = changed();
        const value = store.getState().fontSettings.current.showExamples;
        const onClose = vi.fn();
        renderApp(<SetDefaultConfirmDialog tab="app" onClose={onClose} />, store);
        expect(screen.getByText(/keep their own font/)).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "OK" }));
        expect(store.getState().fontSettings.current.base.showExamples).toBe(value);
        expect(onClose).toHaveBeenCalled();
    });

    it("saves nothing on Cancel", () => {
        const store = changed();
        const base = store.getState().fontSettings.current.base;
        renderApp(<SetDefaultConfirmDialog tab="menu" onClose={() => {}} />, store);
        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
        expect(store.getState().fontSettings.current.base).toBe(base);
    });
});
