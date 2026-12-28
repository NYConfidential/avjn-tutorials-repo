import { renderApp, stubLayout } from "../../test/content";
import { CodeFullScreen } from "./CodeFullScreen";
import { fireEvent, screen } from "@testing-library/react";
import { createRef } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => void stubLayout());

function show(discuss = false) {
    const onDismiss = vi.fn();
    const opener = createRef<HTMLButtonElement>();

    const view = renderApp(
        <CodeFullScreen
            label="Example 1"
            title="Push"
            opener={opener}
            onDismiss={onDismiss}
            discuss={discuss ? () => ({ url: "https://claude.ai", full: "", shortened: false, bare: false }) : undefined}
        >
            <p>code</p>
        </CodeFullScreen>,
    );

    return { onDismiss, ...view };
}

describe("CodeFullScreen", () => {
    it("opens as a dialog with the code, and can turn wrapping on and off", () => {
        show(true);
        expect(screen.getByRole("dialog", { name: "Example 1: Push, full screen" })).toBeInTheDocument();
        const wrap = screen.getByRole("checkbox", { name: "Wrap lines" });
        const body = screen.getByText("code").parentElement!;
        const before = body.classList.contains("code-wrap");
        fireEvent.click(wrap);
        expect(body.classList.contains("code-wrap")).toBe(!before);
        expect(screen.getByRole("button", { name: "Discuss Example 1 with Claude" })).toBeInTheDocument();
    });

    it("goes Back on its button, Escape or a window the browser closed", () => {
        const { onDismiss } = show();
        const dialog = screen.getByRole("dialog") as HTMLDialogElement;
        fireEvent.click(screen.getByRole("button", { name: "Close full screen" }));
        fireEvent(dialog, new Event("cancel", { cancelable: true }));
        dialog.close();
        expect(onDismiss).toHaveBeenCalledTimes(3);
    });
});
