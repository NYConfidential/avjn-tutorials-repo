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
    it("starts with Close, and nothing to reset or save changes nothing", () => {
        const { store, onClose, onSetDefault } = show("code");
        const before = store.getState().fontSettings;
        for (const name of ["Reset to defaults", "Reset to app default", "Set as default"]) {
            expect(button(name)).toBeEnabled();
            fireEvent.click(button(name));
        }
        expect(store.getState().fontSettings).toEqual(before);
        expect(onSetDefault).not.toHaveBeenCalled();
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

    it.each(["menu", "usage"] as const)("cancels every change from the %s tab, which has none of its own", (tab) => {
        const { store } = show(tab);
        change(store);
        fireEvent.click(button("Cancel"));
        expect(store.getState().fontSettings.current.codeWidth).toBe(80);
        expect(button("Close")).toBeInTheDocument();
    });

    it("cancels only its own changes while the tab has some", () => {
        const { store } = show("code");
        change(store);
        const examples = store.getState().fontSettings.current.showExamples;
        act(() => void store.dispatch(showExamplesChanged(!examples)));
        fireEvent.click(button("Cancel"));
        expect(store.getState().fontSettings.current.codeWidth).toBe(80);
        expect(store.getState().fontSettings.current.showExamples).toBe(!examples);
        fireEvent.click(button("Cancel"));
        expect(store.getState().fontSettings.current.showExamples).toBe(examples);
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

    it("brings back the G theme, not white, with Reset to defaults on the Application tab", () => {
        const value = "#c9dcff,#f0fdff,100,0,90";
        localStorage.setItem("shared-themes", JSON.stringify({ themes: [{ id: 1, name: "Blue", value }], global: 1 }));
        const { store } = show("app");
        fireEvent.click(button("Reset to defaults"));
        expect(store.getState().fontSettings.current.headColor).toBe(value);
        expect(store.getState().fontSettings.current.headDark).toBe(value);
        localStorage.clear();
    });
});
