import { appStore, renderApp } from "../../test/content";
import { useSearchOptions } from "./searchOptions";
import type { SearchScope } from "./searchSlice";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

function Card({ scope }: { scope: SearchScope }) {
    const { label, summary, content } = useSearchOptions(scope);
    return (
        <>
            <p data-testid="label">{label}</p>
            <p data-testid="summary">{summary}</p>
            {content}
        </>
    );
}

function open(scope: SearchScope) {
    const { store } = renderApp(<Card scope={scope} />, appStore());
    return () => store.getState().search.options;
}

const drop = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const box = (name: string) => screen.getByRole("checkbox", { name });
const radio = (name: string) => screen.getByRole("radio", { name });
const summary = () => screen.getByTestId("summary").textContent;

describe("useSearchOptions", () => {
    it("names its search, and says nothing has been changed", () => {
        open("all");
        expect(screen.getByTestId("label")).toHaveTextContent("Menu search options");
        expect(summary()).toBe("(default)");
        expect(screen.getByRole("button", { name: "Look in: All" })).toBeInTheDocument();
    });

    it("sets how words match and keeps the choice", () => {
        const options = open("all");
        drop(/^Matching/);
        fireEvent.click(radio("Whole word"));
        fireEvent.click(radio("Any word"));
        fireEvent.click(box("Case sensitive"));
        expect(options()).toMatchObject({ part: "word", match: "any", matchCase: true });
        expect(summary()).toBe("(modified)");
        expect(localStorage.getItem("csharp-tutorial:search-options:v2")).toContain("word");

        fireEvent.click(box("Regular expression"));
        expect(radio("Whole word")).toBeDisabled();
        expect(screen.getByRole("button", { name: "Matching: Regex" })).toBeInTheDocument();
        expect(summary()).toBe("(modified)");
    });

    it("picks where to look, down to nowhere and back to everywhere", () => {
        const options = open("all");
        drop(/^Look in/);
        fireEvent.click(box("Titles"));
        fireEvent.click(box("Quizzes"));
        expect(options()).toMatchObject({ titles: false, areas: { quizzes: false, text: true } });
        expect(screen.getByRole("button", { name: "Look in: 4 of 6" })).toBeInTheDocument();
        fireEvent.click(box("All"));
        expect(options()).toMatchObject({ titles: true, code: true });
        expect(summary()).toBe("(default)");
        fireEvent.click(box("All"));
        expect(screen.getByRole("button", { name: "Look in: Nothing" })).toBeInTheDocument();
        expect(summary()).toBe("(modified)");
    });

    it("leaves quizzes and interview answers to the menu's search on a lesson page", () => {
        open("page");
        drop(/^Look in/);
        expect(box("Quizzes")).toBeDisabled();
        expect(box("Interview answers")).toBeDisabled();
        expect(screen.getByText("Elsewhere only")).toBeInTheDocument();
        expect(screen.getByTestId("label")).toHaveTextContent("Page search options");
        expect(summary()).toBe("(default)");
    });
});
