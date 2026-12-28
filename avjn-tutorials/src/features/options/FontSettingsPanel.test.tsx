import { appStore, renderApp, stubLayout } from "../../test/content";
import { FontSettingsPanel } from "./FontSettingsPanel";
import type { OptionsTab } from "./optionsTabs";
import { fireEvent, screen } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const owner = vi.hoisted(() => ({ usage: false }));
vi.mock("../usage/owner", () => ({ useShowUsage: () => owner.usage }));
vi.mock("../usage/UsagePanel", () => ({ UsagePanel: () => <p>Usage numbers</p> }));

beforeEach(() => {
    stubLayout();
    owner.usage = false;
});

function Panel() {
    const [active, setActive] = useState<OptionsTab>("app");
    return <FontSettingsPanel active={active} onActiveChange={setActive} onOpenViewer={() => {}} onPickColor={() => {}} />;
}

const tab = (name: string) => screen.getByRole("tab", { name });

describe("FontSettingsPanel", () => {
    it("shows the settings of the tab picked", () => {
        renderApp(<Panel />, appStore());
        expect(screen.getByRole("heading", { name: "Application" })).toBeInTheDocument();
        fireEvent.click(tab("Code"));
        expect(screen.getByRole("heading", { name: "Code boxes" })).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Application" })).not.toBeInTheDocument();
        expect(screen.queryByRole("tab", { name: "Usage" })).not.toBeInTheDocument();
    });

    it("moves between the tabs with the arrows, Home and End", () => {
        renderApp(<Panel />, appStore());
        const press = (from: string, key: string) => fireEvent.keyDown(tab(from), { key });
        press("Application", "ArrowRight");
        expect(tab("Menu")).toHaveAttribute("aria-selected", "true");
        expect(tab("Menu")).toHaveFocus();
        press("Menu", "End");
        expect(tab("Contents")).toHaveFocus();
        press("Contents", "ArrowRight");
        expect(tab("Application")).toHaveFocus();
        press("Application", "ArrowLeft");
        expect(tab("Contents")).toHaveFocus();
        press("Contents", "Home");
        expect(tab("Application")).toHaveFocus();
        press("Application", "a");
        expect(tab("Application")).toHaveFocus();
    });

    it("adds the Usage tab for the owner", () => {
        owner.usage = true;
        renderApp(<Panel />, appStore());
        fireEvent.click(tab("Usage"));
        expect(screen.getByText("Usage numbers")).toBeInTheDocument();
    });
});
