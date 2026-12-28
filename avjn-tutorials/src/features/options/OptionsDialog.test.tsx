import { appStore, renderApp, stubLayout } from "../../test/content";
import { OptionsDialog } from "./OptionsDialog";
import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../components/headerColor/HeaderColorPicker", () => ({
    HeaderColorPicker: ({ open, onClose, onChange }: Record<string, never>) => {
        const picker = { open, onClose, onChange } as unknown as {
            open: boolean;
            onClose: () => void;
            onChange: (key: string, value: string) => void;
        };

        return picker.open ? (
            <div aria-label="Picker">
                <button type="button" onClick={() => picker.onChange("headDark", "auto")}>
                    Pick
                </button>
                <button type="button" onClick={picker.onClose}>
                    Done
                </button>
            </div>
        ) : null;
    },
}));

beforeEach(() => void stubLayout());

function open() {
    const onClose = vi.fn();
    const view = renderApp(<OptionsDialog open onClose={onClose} />, appStore());
    return { onClose, ...view };
}

const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("OptionsDialog", () => {
    it("asks before Apply saves a change", () => {
        const { store } = open();
        fireEvent.click(screen.getByRole("checkbox", { name: "Show examples" }));
        press("Apply");
        const confirm = screen.getByRole("dialog", { name: "Apply these settings?" });
        fireEvent.click(within(confirm).getByRole("button", { name: "OK" }));
        const { current, applied } = store.getState().fontSettings;
        expect(applied.showExamples).toBe(current.showExamples);
        expect(screen.queryByRole("dialog", { name: "Apply these settings?" })).not.toBeInTheDocument();
    });

    it("asks before Set as default", () => {
        open();
        fireEvent.click(screen.getByRole("checkbox", { name: "Show examples" }));
        press("Set as default");
        const confirm = screen.getByRole("dialog", { name: "Set as default?" });
        fireEvent.click(within(confirm).getByRole("button", { name: "Cancel" }));
        expect(screen.queryByRole("dialog", { name: "Set as default?" })).not.toBeInTheDocument();
    });

    it("opens the color picker and the other windows beside it", () => {
        open();
        press("Theme color");
        press("Pick");
        press("Done");
        expect(screen.queryByText("Pick")).not.toBeInTheDocument();
        fireEvent.click(within(document.querySelector<HTMLElement>(".app-actions")!).getAllByRole("button")[0]);
        expect(screen.getAllByRole("dialog").length).toBeGreaterThan(1);
    });

    it("closes", () => {
        const { onClose } = open();
        fireEvent.click(screen.getAllByRole("button", { name: "Close" }).at(-1)!);
        expect(onClose).toHaveBeenCalled();
    });
});
