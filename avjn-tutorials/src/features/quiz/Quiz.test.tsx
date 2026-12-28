import { renderApp } from "../../test/content";
import { Quiz } from "./Quiz";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

const questions = [
    { id: "q1", question: "First?", options: ["Right", "Wrong"], answerIndex: 0, explanation: "That is why." },
    { id: "q2", question: "Second?", options: ["Bad", "Good"], answerIndex: 1 },
];

describe("Quiz", () => {
    it("marks the pick at once and keeps it until cleared", () => {
        const { store } = renderApp(<Quiz questions={questions} promptContext={{ path: "M1", trail: ["Basics"] }} />);
        fireEvent.click(screen.getByRole("radio", { name: "Right" }));
        expect(store.getState().quiz.answers.q1).toBe(0);
        expect(screen.getByRole("radio", { name: "Wrong" })).toBeDisabled();
        expect(screen.getByText("That is why.")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("radio", { name: "Bad" }));
        expect(screen.getByRole("radio", { name: "Bad" }).closest("label")).toHaveClass("is-incorrect");

        fireEvent.click(screen.getAllByRole("button", { name: /Try again|Clear|Reset/ })[0]);
        expect(store.getState().quiz.answers.q1).toBeUndefined();
    });

    it("builds a prompt for Claude about a question", () => {
        renderApp(<Quiz questions={questions} promptContext={{ path: "M1", trail: ["Basics"] }} />);
        fireEvent.click(screen.getByRole("button", { name: "Discuss Question 2 with Claude" }));
        const link = screen.getAllByRole("link")[0];
        expect(decodeURIComponent(link.getAttribute("href")!)).toContain("Second?");
    });
});
