import { CURRICULUM, renderApp } from "../../test/content";
import { RelatedLinks } from "./RelatedLinks";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

const module = CURRICULUM.modules[0];

describe("RelatedLinks", () => {
    it("opens the place to review, by its title or by its ID when the title isn't there", () => {
        const { store } = renderApp(<RelatedLinks module={module} ids={["1.1.1.1", "1.9"]} />);
        expect(screen.getByText("1.9")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: /Integers/ }));
        expect(store.getState().curriculum.selectedNodeId).toBe("1.1.1.1");
    });

    it("shows nothing with nothing to review", () => {
        const { container } = renderApp(<RelatedLinks module={module} ids={[]} />);
        expect(container).toBeEmptyDOMElement();
    });
});
