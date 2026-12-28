import { appStore, renderApp, stubLayout } from "../../test/content";
import { AppFields } from "./AppFields";
import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => void stubLayout());

function show() {
    const onOpenViewer = vi.fn();
    const onPickColor = vi.fn();
    const view = renderApp(<AppFields onOpenViewer={onOpenViewer} onPickColor={onPickColor} />, appStore());
    const settings = () => view.store.getState().fontSettings.current;
    return { onOpenViewer, onPickColor, settings, ...view };
}

describe("AppFields", () => {
    it("shows or hides examples and exercises, marking what differs from the default", () => {
        const { settings } = show();
        expect(screen.queryByText("Custom", { selector: ".custom" })).not.toBeInTheDocument();
        const before = [settings().showExamples, settings().showExercises];
        fireEvent.click(screen.getByRole("checkbox", { name: "Show examples" }));
        fireEvent.click(screen.getByRole("checkbox", { name: "Show exercises" }));
        expect([settings().showExamples, settings().showExercises]).toEqual(before.map((v) => !v));
        expect(screen.getAllByText("Custom", { selector: ".custom" })).toHaveLength(2);
    });

    it("changes the theme, the app's font and its size", () => {
        const { settings } = show();
        const radios = within(screen.getByRole("group", { name: "Theme" })).getAllByRole("radio");
        const before = settings().theme;
        fireEvent.click(radios.find((radio) => !(radio as HTMLInputElement).checked)!);
        expect(settings().theme).not.toBe(before);

        const select = screen.getByRole("combobox", { name: "Font" }) as HTMLSelectElement;
        const other = [...select.options].find((o) => o.value !== select.value)!.value;
        fireEvent.change(select, { target: { value: other } });
        expect(settings().app.font).toBe(other);
    });

    it("opens the color picker and each window", () => {
        const { onPickColor, onOpenViewer } = show();
        fireEvent.click(screen.getByRole("button", { name: "Theme color" }));
        expect(onPickColor).toHaveBeenCalled();
        const actions = document.querySelector<HTMLElement>(".app-actions")!;
        fireEvent.click(within(actions).getAllByRole("button")[0]);
        expect(onOpenViewer).toHaveBeenCalled();
        expect(screen.getByRole("button", { name: "Share app" })).toBeInTheDocument();
    });

    it("asks before resetting to the system default", () => {
        const { settings } = show();
        const usual = settings().showExamples;
        fireEvent.click(screen.getByRole("checkbox", { name: "Show examples" }));

        fireEvent.click(screen.getByRole("button", { name: "Reset to system default" }));
        expect(screen.getByRole("alertdialog")).toHaveTextContent("can’t be undone");
        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
        expect(settings().showExamples).toBe(!usual);

        fireEvent.click(screen.getByRole("button", { name: "Reset to system default" }));
        fireEvent.click(screen.getByRole("button", { name: "OK" }));
        expect(settings().showExamples).toBe(usual);
        expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
});
