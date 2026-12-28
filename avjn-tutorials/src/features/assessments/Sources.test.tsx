import { Sources } from "./Sources";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("Sources", () => {
    it("links each source in a new tab with its license", () => {
        render(<Sources sources={[{ name: "The docs", url: "https://example.com/", license: "MIT" }]} />);
        expect(screen.getByRole("link", { name: "The docs", hidden: true })).toHaveAttribute("target", "_blank");
        expect(screen.getByRole("listitem", { hidden: true })).toHaveTextContent("The docs (MIT)");
    });

    it("shows nothing without sources", () => {
        const { container } = render(<Sources sources={[]} />);
        expect(container).toBeEmptyDOMElement();
    });
});
