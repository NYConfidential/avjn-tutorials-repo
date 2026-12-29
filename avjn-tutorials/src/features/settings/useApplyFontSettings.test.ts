import { newStore, renderStoreHook } from "../../test/hooks";
import {
    codeLinesChanged,
    colorChanged,
    contentWidthChanged,
    densityChanged,
    fontChanged,
    scaleChanged,
    sizesChanged,
    speechRateChanged,
    themeChanged,
} from "./fontSettingsSlice";
import { useApplyFontSettings } from "./useApplyFontSettings";
import { act, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const speech = { setSpeechRate: vi.fn(), setSpeechVoice: vi.fn() };
vi.mock("../narration/speech", () => ({
    setSpeechRate: (rate: number) => speech.setSpeechRate(rate),
    setSpeechVoice: (voice: string) => speech.setSpeechVoice(voice),
}));

const root = document.documentElement;
const variable = (name: string) => root.style.getPropertyValue(name);

function applied(...actions: Parameters<ReturnType<typeof newStore>["dispatch"]>[0][]) {
    const store = newStore();
    actions.forEach((action) => store.dispatch(action));
    return renderStoreHook(() => useApplyFontSettings(), undefined, store);
}

afterEach(() => root.removeAttribute("style"));

describe("useApplyFontSettings", () => {
    it("zooms the page to the Application size, and sets each part's size against it", () => {
        applied(scaleChanged({ scope: "app", value: 120 }), scaleChanged({ scope: "code", value: 90 }));

        expect(root.style.zoom).toBe("1.2");
        expect(variable("--code-scale")).toBe("0.75");
        expect(variable("--font-scale")).toBe("1");
    });

    it("zooms everything by Custom density, on top of the Application size", () => {
        applied(scaleChanged({ scope: "app", value: 120 }), densityChanged("custom"), sizesChanged({ densityScale: 50 }));

        expect(root.style.zoom).toBe("0.6");
        expect(variable("--font-scale")).toBe("1");
    });

    it("never zooms a phone past 100%", () => {
        vi.spyOn(window, "matchMedia").mockReturnValue({
            matches: true,
            addEventListener: () => {},
            removeEventListener: () => {},
        } as unknown as MediaQueryList);

        applied(scaleChanged({ scope: "app", value: 130 }));

        expect(root.style.zoom).toBe("1");
        expect(variable("--app-text")).toBe("1.3");
        expect(variable("--font-scale")).toBe("1.3");
    });

    it("writes the fonts, width, theme and how long lines show", () => {
        applied(
            fontChanged({ scope: "content", value: "georgia" }),
            contentWidthChanged(120),
            codeLinesChanged("scroll"),
            themeChanged("dark"),
        );

        expect(variable("--sans")).toContain("Georgia");
        expect(variable("--menu-font")).toContain("system-ui");
        expect(variable("--content-width")).toBe("1.2");
        expect(root.dataset.codeLines).toBe("scroll");
        expect(root.dataset.theme).toBe("dark");
    });

    it("follows a change, and hands the narration its speed", () => {
        const { store } = applied();

        act(() => void store.dispatch(speechRateChanged(1.25)));

        expect(speech.setSpeechRate).toHaveBeenLastCalledWith(1.25);
    });

    it("loads and paints a chosen color", async () => {
        applied(colorChanged(["backColor", "#0f1b30"]));

        await waitFor(() => expect(variable("--bg")).toBe("#0f1b30"));
    });
});
