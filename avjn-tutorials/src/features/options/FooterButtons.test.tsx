import { appStore, renderApp } from "../../test/content";
import { changesApplied, codeWidthChanged, showExamplesChanged } from "../settings/fontSettingsSlice";
import { FontDefaultsButtons } from "./FooterButtons";
import type { OptionsTab } from "./optionsTabs";
import { act, fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

function show(tab: OptionsTab) {
    const handlers = { onReset: vi.fn(), onApply: vi.fn(), onClose: vi.fn() };
    const { store } = renderApp(<FontDefaultsButtons tab={tab} {...handlers} />, appStore());
    return { store, ...handlers };
}

const button = (name: string) => screen.getByRole("button", { name });
const change = (store: ReturnType<typeof appStore>) => act(() => void store.dispatch(codeWidthChanged(90)));

describe("FontDefaultsButtons", () => {
    it("starts with Reset to Default, unlit, and Close", () => {
        const { store, onClose, onReset } = show("code");
        const before = store.getState().fontSettings;
        expect(button("Reset to Default")).not.toHaveClass("differs");
        fireEvent.click(button("Reset to Default"));
        expect(onReset).not.toHaveBeenCalled();
        expect(store.getState().fontSettings).toEqual(before);
        fireEvent.click(button("Close"));
        expect(onClose).toHaveBeenCalled();
    });

    it("turns both into Cancel and Apply once something changes", () => {
        const { store, onApply } = show("code");
        change(store);
        expect(screen.getAllByRole("button").map((each) => each.textContent)).toEqual(["Cancel", "Apply"]);
        fireEvent.click(button("Apply"));
        expect(onApply).toHaveBeenCalled();
        fireEvent.click(button("Cancel"));
        expect(button("Close")).toBeInTheDocument();
    });

    it("lights Reset to Default while the tab differs, once applied", () => {
        const { store, onReset } = show("code");
        change(store);
        act(() => void store.dispatch(changesApplied()));
        expect(button("Reset to Default")).toHaveClass("differs");
        fireEvent.click(button("Reset to Default"));
        expect(onReset).toHaveBeenCalled();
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

    it("has no reset at the bottom of the Application tab", () => {
        show("app");
        expect(screen.getAllByRole("button").map((each) => each.textContent)).toEqual(["Close"]);
    });
});
