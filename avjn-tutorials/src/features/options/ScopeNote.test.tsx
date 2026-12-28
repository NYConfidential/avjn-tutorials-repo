import { appStore, renderApp } from "../../test/content";
import { themeChanged } from "../settings/fontSettingsSlice";
import { ScopeNote } from "./ScopeNote";
import { act, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("ScopeNote", () => {
    it("says when there are changes to apply", () => {
        const { store } = renderApp(<ScopeNote scope="app" />, appStore());
        expect(screen.getByRole("status").textContent).toBe("");
        const other = store.getState().fontSettings.current.theme === "dark" ? "light" : "dark";
        act(() => void store.dispatch(themeChanged(other)));
        expect(screen.getByRole("status")).toHaveTextContent("changes that aren’t applied yet");
    });
});
