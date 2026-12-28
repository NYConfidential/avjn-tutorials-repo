import { CURRICULUM, loadedStore, QUIZZES, renderApp, startVisit, stubLayout } from "../../test/content";
import { QuizRunner } from "./QuizRunner";
import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const module = CURRICULUM.modules[0];
const quiz = QUIZZES.quizzes[0];
let scrolled: ReturnType<typeof stubLayout>;

beforeEach(() => {
    scrolled = stubLayout();
});

const questions = () => screen.getAllByRole("listitem").filter((li) => li.classList.contains("quiz-question"));
const pick = (at: number, name: RegExp | string) => fireEvent.click(within(questions()[at]).getByLabelText(name));

function answerAll(store = loadedStore()) {
    const view = renderApp(<QuizRunner module={module} quiz={quiz} number={1} onBack={() => {}} />, store);
    pick(0, "Yes");
    pick(1, "Yes");
    pick(1, "Maybe");
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    return view;
}

describe("QuizRunner", () => {
    it("marks a single answer at once and offers to try a wrong one again", () => {
        renderApp(<QuizRunner module={module} quiz={quiz} number={1} onBack={() => {}} />);
        expect(screen.getByText("0 of 0 correct")).toBeInTheDocument();

        pick(0, "No");
        const first = within(questions()[0]);
        expect(first.getByText("Not quite.")).toBeInTheDocument();
        expect(first.getByText("Your answer · wrong")).toBeInTheDocument();
        expect(first.getByText("Correct answer")).toBeInTheDocument();
        expect(first.getByText("Review:")).toBeInTheDocument();
        expect(first.getByLabelText(/Yes/)).toBeDisabled();

        fireEvent.click(first.getByRole("button", { name: /Try again/ }));
        expect(first.queryByText("Not quite.")).not.toBeInTheDocument();
        pick(0, "Yes");
        expect(first.getByText("Correct.")).toBeInTheDocument();
        // The first answer stands: trying again doesn't change the score.
        expect(screen.getByText(/0 right first time/)).toBeInTheDocument();
    });

    it("lets a multiple answer be changed until it is checked", () => {
        renderApp(<QuizRunner module={module} quiz={quiz} number={1} onBack={() => {}} />);
        const check = screen.getByRole("button", { name: "Check answer" });
        expect(check).toBeDisabled();
        pick(1, "No");
        expect(check).toBeEnabled();
        pick(1, "No");
        expect(check).toBeDisabled();
        pick(1, "Maybe");
        pick(1, "Yes");
        fireEvent.click(check);
        expect(within(questions()[1]).getByText("Correct.")).toBeInTheDocument();
    });

    it("saves the best score once every question has a first answer, then starts over", () => {
        const { store } = answerAll();
        expect(store.getState().progress.quizBest[quiz.id]).toEqual({ correct: 2, total: 2 });
        expect(screen.getByText("New best score")).toBeInTheDocument();
        expect(screen.getByText("Best: 2 of 2 (100%)")).toBeInTheDocument();

        fireEvent.click(screen.getAllByRole("button", { name: "Start over" })[1]);
        expect(screen.queryByText("New best score")).not.toBeInTheDocument();
        expect(screen.getByText("0 of 0 correct")).toBeInTheDocument();
        expect(scrolled).toHaveBeenCalled();
    });

    it("says how the score now differs from the first try", () => {
        renderApp(<QuizRunner module={module} quiz={quiz} number={1} onBack={() => {}} />);
        pick(0, "No");
        pick(1, "Yes");
        pick(1, "Maybe");
        fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
        fireEvent.click(screen.getByRole("button", { name: /Try again/ }));
        pick(0, "Yes");
        expect(screen.getByText(/1 of 2 correct first time/)).toBeInTheDocument();
        expect(screen.getByText("2 of 2 correct now")).toBeInTheDocument();
    });

    it("finds the answers as the reader left them in the same visit", () => {
        startVisit();
        const first = answerAll();
        first.unmount();
        renderApp(<QuizRunner module={module} quiz={quiz} number={1} onBack={() => {}} />, first.store);
        expect(screen.getAllByText("2 of 2 correct")).toHaveLength(2);
    });

    it("moves between radio options with the arrows without picking", () => {
        renderApp(<QuizRunner module={module} quiz={quiz} number={1} onBack={() => {}} />);
        const [yes, no, maybe] = within(questions()[0]).getAllByRole("radio");
        yes.focus();
        fireEvent.keyDown(yes, { key: "ArrowDown" });
        expect(no).toHaveFocus();
        fireEvent.keyDown(no, { key: "ArrowUp" });
        fireEvent.keyDown(yes, { key: "ArrowLeft" });
        expect(maybe).toHaveFocus();
        fireEvent.keyDown(maybe, { key: "Enter" });
        expect(maybe).toHaveFocus();
        expect(screen.getByText("0 of 0 correct")).toBeInTheDocument();
    });

    it("goes back to the list", () => {
        const back = vi.fn();
        renderApp(<QuizRunner module={module} quiz={quiz} number={1} onBack={back} />);
        fireEvent.click(screen.getByRole("button", { name: "← All quizzes" }));
        expect(back).toHaveBeenCalled();
    });

    it("on a topic's page labels each question and has no list or review links", () => {
        const store = loadedStore();
        renderApp(<QuizRunner module={module} quiz={quiz} topicId="1.1.1" />, store);
        expect(screen.queryByRole("button", { name: "← All quizzes" })).not.toBeInTheDocument();
        expect(screen.getByText("Multiple choice")).toBeInTheDocument();
        expect(screen.getByText("Integers")).toBeInTheDocument();
        pick(0, "No");
        expect(screen.queryByText("Review:")).not.toBeInTheDocument();
    });

    it("shows the code of an output question and names the prompt for Claude", () => {
        renderApp(<QuizRunner module={module} quiz={QUIZZES.quizzes[1]} number={2} />);
        expect(screen.getByText("Pick the exact output.")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Discuss Question 1 with Claude" }));
        const link = screen.getAllByRole("link")[0];
        expect(decodeURIComponent(link.getAttribute("href")!)).toContain("Quiz 2");
    });
});
