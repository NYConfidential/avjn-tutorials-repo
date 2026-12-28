import { appStore, renderApp } from "../../test/content";
import { NarrationField } from "./NarrationField";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("NarrationField", () => {
    it("is off until turned on", () => {
        const { store } = renderApp(<NarrationField />, appStore());
        const box = screen.getByRole("checkbox", { name: "Narration" });
        expect(box).not.toBeChecked();
        fireEvent.click(box);
        expect(store.getState().fontSettings.current.narration).toBe(true);
        expect(screen.getByText("On")).toBeInTheDocument();
        expect(screen.getByText("Custom")).toBeInTheDocument();
    });
});
