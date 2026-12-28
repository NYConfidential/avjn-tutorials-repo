import { appStore, renderApp } from "../../test/content";
import { API_WAIT_MAX } from "../settings/fontSettingsSlice";
import { ApiWaitField } from "./ApiWaitField";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

function show() {
    const { store } = renderApp(<ApiWaitField />, appStore());
    const box = screen.getByRole("spinbutton", { name: "Wait for API" });
    const wait = () => store.getState().fontSettings.current.apiWait;
    return { box, wait, type: (value: string) => fireEvent.change(box, { target: { value } }) };
}

describe("ApiWaitField", () => {
    it("takes a number of seconds as it is typed", () => {
        const { box, wait, type } = show();
        type("45");
        expect(wait()).toBe(45);
        expect(screen.getByText("Custom")).toBeInTheDocument();
        fireEvent.blur(box);
        expect(box).toHaveValue(45);
    });

    it("brings a number past the limit to the limit on leaving, and an emptied box back", () => {
        const { box, wait, type } = show();
        const usual = wait();
        type("");
        expect(wait()).toBe(usual);
        fireEvent.blur(box);
        expect(box).toHaveValue(usual);
        type(String(API_WAIT_MAX + 1));
        expect(wait()).toBe(usual);
        fireEvent.blur(box);
        expect(wait()).toBe(API_WAIT_MAX);
    });
});
