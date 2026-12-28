import reducer, { densityChanged, initialFontSettings, readChoices } from "./fontSettingsSlice";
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
});
