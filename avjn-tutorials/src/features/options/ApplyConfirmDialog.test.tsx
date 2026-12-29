import { appStore, renderApp, stubLayout } from "../../test/content";
import { codeWidthChanged, showExamplesChanged } from "../settings/fontSettingsSlice";
import { ApplyConfirmDialog, ResetConfirmDialog } from "./ApplyConfirmDialog";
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
    ])("lists what will change on a part's tab; %s keeps or undoes it", (name, kept) => {
        const store = appStore();
        store.dispatch(codeWidthChanged(88));
        const onClose = vi.fn();
        renderApp(<ApplyConfirmDialog open tab="code" onClose={onClose} />, store);
        expect(screen.getByRole("listitem")).toHaveTextContent("Format code for:");
        fireEvent.click(screen.getByRole("button", { name }));
        expect(onClose).toHaveBeenCalled();
        const { current, applied } = store.getState().fontSettings;
        expect(current.codeWidth).toBe(kept ? 88 : 80);
        expect(applied.codeWidth).toBe(current.codeWidth);
    });

    it.each([
        ["Apply", true],
        ["Cancel", false],
    ])("says on the Application tab that the whole app changes; %s", (name, saved) => {
        const store = changed();
        const value = store.getState().fontSettings.current.showExamples;
        renderApp(<ApplyConfirmDialog open tab="app" onClose={() => {}} />, store);
        expect(screen.getByRole("dialog", { name: "Apply to the Whole App?" })).toHaveTextContent("keep their own font");
        fireEvent.click(screen.getByRole("button", { name }));
        const { current, applied } = store.getState().fontSettings;
        // Cancel only closes the question; the change still waits.
        expect(current.showExamples).toBe(value);
        expect(applied.showExamples).toBe(saved ? value : !value);
    });
});

describe("ResetConfirmDialog", () => {
    it.each([
        ["Reset", 1],
        ["Cancel", 0],
    ])("asks first; %s", (name, times) => {
        const onReset = vi.fn();
        const onClose = vi.fn();
        renderApp(
            <ResetConfirmDialog open title="Reset to Default?" text="It all goes." onReset={onReset} onClose={onClose} />,
            appStore(),
        );
        expect(screen.getByRole("dialog", { name: "Reset to Default?" })).toHaveTextContent("It all goes.");
        fireEvent.click(screen.getByRole("button", { name }));
        expect(onReset).toHaveBeenCalledTimes(times);
        expect(onClose).toHaveBeenCalled();
    });
});
