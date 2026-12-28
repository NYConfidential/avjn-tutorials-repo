import { appStore, renderApp } from "../../test/content";
import { OptionsHelp } from "./OptionsHelp";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("OptionsHelp", () => {
    it("opens and closes the tab's help beside its heading", () => {
        renderApp(<OptionsHelp scope="app" />, appStore());
        expect(screen.getByRole("heading", { name: "Application" })).toBeInTheDocument();
        const help = screen.getByRole("button", { name: "Help" });
        expect(screen.queryByText("Narration:")).not.toBeInTheDocument();
        fireEvent.click(help);
        expect(help).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByText("Narration:")).toBeInTheDocument();
        fireEvent.click(help);
        expect(screen.queryByText("Narration:")).not.toBeInTheDocument();
    });
});
