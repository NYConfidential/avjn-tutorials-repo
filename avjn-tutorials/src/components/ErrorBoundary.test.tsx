import { ErrorBoundary } from "./ErrorBoundary";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

let broken = true;

function Part() {
    if (broken) {
        throw new Error("broken");
    }
    return <p>Works</p>;
}

describe("ErrorBoundary", () => {
    it("shows the fallback for a failed part and tries again when the key changes", () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        broken = true;

        const at = (key: number) => (
            <ErrorBoundary fallback={<p>Failed</p>} resetKey={key}>
                <Part />
            </ErrorBoundary>
        );

        const { rerender } = render(at(1));
        expect(screen.getByText("Failed")).toBeInTheDocument();
        broken = false;
        rerender(at(1));
        expect(screen.getByText("Failed")).toBeInTheDocument();
        rerender(at(2));
        expect(screen.getByText("Works")).toBeInTheDocument();
    });

    it("leaves an extra out without a fallback", () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        broken = true;

        const { container } = render(
            <ErrorBoundary>
                <Part />
            </ErrorBoundary>,
        );

        expect(container).toBeEmptyDOMElement();
    });
});
