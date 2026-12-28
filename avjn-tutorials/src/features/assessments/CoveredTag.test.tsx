import { loadedStore, renderApp } from "../../test/content";
import { CoveredTag } from "./CoveredTag";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("CoveredTag", () => {
    it("names the section a question is about and goes back to it", () => {
        const { store } = renderApp(<CoveredTag id="1.1.1.1" questionId="q1" />);
        fireEvent.click(screen.getByRole("button", { name: /Integers/ }));
        expect(store.getState().curriculum.selectedNodeId).toBe("1.1.1.1");
        expect(store.getState().curriculum.practiceSpot).toBe("q1");
    });

    it("shows the ID until the module has loaded", () => {
        const store = loadedStore();
        renderApp(<CoveredTag id="9.1.1.1" questionId="q1" />, store);
        expect(screen.getByText("9.1.1.1")).toBeInTheDocument();
    });
});
