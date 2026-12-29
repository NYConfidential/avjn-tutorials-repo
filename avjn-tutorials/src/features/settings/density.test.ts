import reducer, { densityChanged, initialFontSettings, readChoices, sizesChanged } from "./fontSettingsSlice";
import { describe, expect, it } from "vitest";

describe("density", () => {
    it("is Automatic unless a valid choice was saved", () => {
        expect(readChoices().density).toBe("auto");
        expect(readChoices({ density: "tiny" }).density).toBe("auto");
        expect(readChoices({ density: "compact" }).density).toBe("compact");
    });

    it("changes on screen and waits for Apply", () => {
        const state = reducer(initialFontSettings, densityChanged("comfortable"));
        expect(state.current.density).toBe("comfortable");
        expect(state.applied.density).toBe("auto");
    });

    it("keeps the custom size between 20% and 200%", () => {
        expect(readChoices().densityScale).toBe(100);
        expect(readChoices({ densityScale: 5 }).densityScale).toBe(20);
        expect(readChoices({ densityScale: 500 }).densityScale).toBe(200);
    });

    it("starts the custom size over on Automatic", () => {
        const custom = reducer(initialFontSettings, sizesChanged({ densityScale: 150 }));
        expect(reducer(custom, densityChanged("compact")).current.densityScale).toBe(150);
        expect(reducer(custom, densityChanged("auto")).current.densityScale).toBe(100);
    });
});
