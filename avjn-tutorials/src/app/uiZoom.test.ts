import { uiZoom } from "./uiZoom";
import { describe, expect, it } from "vitest";

describe("uiZoom", () => {
    it("is the page's zoom, or 1 without one", () => {
        expect(uiZoom()).toBe(1);
        document.documentElement.style.zoom = "1.25";
        expect(uiZoom()).toBe(1.25);
        document.documentElement.style.zoom = "";
    });
});
