import { applyTheme, normaliseTheme, paintWith } from "./theme";
import { afterEach, describe, expect, it, vi } from "vitest";

/** The device's light or dark setting, which a test can change. */
function device(dark: boolean) {
    let listener = () => {};

    const query = {
        matches: dark,
        addEventListener: (_name: string, next: () => void) => {
            listener = next;
        },
        removeEventListener: vi.fn(),
    };

    vi.spyOn(window, "matchMedia").mockReturnValue(query as unknown as MediaQueryList);
    return {
        query,
        turn(next: boolean) {
            query.matches = next;
            listener();
        },
    };
}

const root = document.documentElement;
const bar = () => document.querySelector('meta[name="theme-color"]')!.getAttribute("content");
const meta = document.head.appendChild(Object.assign(document.createElement("meta"), { name: "theme-color" }));

afterEach(() => {
    paintWith(() => {});
    delete root.dataset.force;
    root.removeAttribute("style");
    meta.removeAttribute("content");
});

describe("the theme", () => {
    it("follows the device until stopped", () => {
        const { turn, query } = device(true);

        const stop = applyTheme("system");
        expect([root.dataset.theme, bar()]).toEqual(["dark", "#16171d"]);

        turn(false);
        expect([root.dataset.theme, bar()]).toEqual(["light", "#ffffff"]);

        stop();
        expect(query.removeEventListener).toHaveBeenCalled();
    });

    it("keeps the one chosen, unless a background reads on one look only", () => {
        device(false);

        applyTheme("dark");
        expect(root.dataset.theme).toBe("dark");

        root.dataset.force = "light";
        applyTheme("dark");
        expect([root.dataset.scheme, root.dataset.theme]).toEqual(["dark", "light"]);
    });

    it("paints the chosen colors again, with their status bar color", () => {
        device(false);
        applyTheme("light");
        const paint = vi.fn(() => root.style.setProperty("--bar-light", "#123456"));

        paintWith(paint);

        expect(paint).toHaveBeenCalled();
        expect(bar()).toBe("#123456");
    });

    it("follows the device for a stored theme it doesn't know", () => {
        expect([normaliseTheme("dark"), normaliseTheme("sepia"), normaliseTheme(undefined)]).toEqual([
            "dark",
            "system",
            "system",
        ]);
    });
});
