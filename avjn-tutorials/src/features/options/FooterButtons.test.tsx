import { appStore, renderApp } from "../../test/content";
import { codeWidthChanged, showExamplesChanged } from "../settings/fontSettingsSlice";
import { FontDefaultsButtons } from "./FooterButtons";
import type { OptionsTab } from "./optionsTabs";
import { act, fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

function show(tab: OptionsTab) {
    const handlers = { onSetDefault: vi.fn(), onApply: vi.fn(), onClose: vi.fn() };
    const { store } = renderApp(<FontDefaultsButtons tab={tab} {...handlers} />, appStore());
    return { store, ...handlers };
}

const button = (name: string) => screen.getByRole("button", { name });
const change = (store: ReturnType<typeof appStore>) => act(() => void store.dispatch(codeWidthChanged(90)));

describe("FontDefaultsButtons", () => {
    it("starts with Close and nothing to reset", () => {
        const { onClose } = show("app");
        expect(button("Reset to defaults")).toBeDisabled();
        expect(button("Set as default")).toBeDisabled();
        fireEvent.click(button("Close"));
        expect(onClose).toHaveBeenCalled();
    });

    it("turns Close into Cancel and Apply once something changes", () => {
        const { store, onApply, onSetDefault } = show("code");
        change(store);
        fireEvent.click(button("Apply"));
        expect(onApply).toHaveBeenCalled();
        fireEvent.click(button("Set as default"));
        expect(onSetDefault).toHaveBeenCalledWith("code");
        fireEvent.click(button("Cancel"));
        expect(button("Close")).toBeInTheDocument();
    });

    it("resets a part's tab to its own default or the app's", () => {
        const { store } = show("code");
        change(store);
        fireEvent.click(button("Reset to defaults"));
        expect(store.getState().fontSettings.current.codeWidth).toBe(80);
        change(store);
        fireEvent.click(button("Reset to app default"));
        expect(store.getState().fontSettings.current.codeWidth).toBe(80);
    });

    it("can't cancel from a tab that has no changes of its own", () => {
        const { store } = show("menu");
        change(store);
        expect(button("Cancel")).toBeDisabled();
    });

    it("has only Close and Apply on the Usage tab", () => {
        const { store } = show("usage");
        expect(screen.getAllByRole("button")).toHaveLength(1);
        act(() => void store.dispatch(showExamplesChanged(!store.getState().fontSettings.current.showExamples)));
        expect(button("Apply")).toBeInTheDocument();
    });

    it("resets everything on the Application tab", () => {
        const { store } = show("app");
        change(store);
        fireEvent.click(button("Reset to defaults"));
        expect(store.getState().fontSettings.current.codeWidth).toBe(80);
    });
});
