import { copyText } from "./copyText";
import { afterEach, describe, expect, it, vi } from "vitest";

const button = () => document.body.appendChild(document.createElement("button"));

afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
});

describe("copyText", () => {
    it("uses the clipboard", async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal("navigator", { clipboard: { writeText } });

        await expect(copyText("a\n  b", button())).resolves.toBe(true);
        expect(writeText).toHaveBeenCalledWith("a\n  b");
    });

    it("copies through a text field where the browser has no clipboard", async () => {
        vi.stubGlobal("navigator", {});
        let copied = "";
        document.execCommand = vi.fn(() => {
            copied = document.querySelector("textarea")!.value;
            return true;
        });
        const from = button();

        await expect(copyText("a\n  b", from)).resolves.toBe(true);
        expect(copied).toBe("a\n  b");
        expect(document.querySelector("textarea")).toBeNull();
        expect(from).toHaveFocus();
    });

    it("says when it couldn't copy", async () => {
        vi.stubGlobal("navigator", {});
        document.execCommand = vi.fn(() => {
            throw new Error("refused");
        });

        await expect(copyText("a", button())).resolves.toBe(false);
    });
});
