import { CONTENT, CURRICULUM, INTERVIEW, loadedStore, renderApp, startVisit, stubLayout } from "../../test/content";
import { InterviewPage, TopicInterview } from "./InterviewPage";
import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

const module = CURRICULUM.modules[0];

beforeEach(() => {
    stubLayout();
    startVisit();
});

const cards = () => screen.getAllByRole("listitem").filter((li) => li.classList.contains("interview-card"));
const filter = (name: string) => fireEvent.click(screen.getByRole("radio", { name }));
const show = (at: number) => fireEvent.click(within(cards()[at]).getAllByRole("button", { name: "Show answer" })[0]);

function open(store = loadedStore()) {
    return renderApp(<InterviewPage module={module} data={INTERVIEW} />, store);
}

describe("InterviewPage", () => {
    it("keeps each answer hidden until asked for, with its points, follow-ups and review links", () => {
        open();
        expect(screen.queryByText("Answer to 1-iq-1.")).not.toBeInTheDocument();
        show(0);
        expect(screen.getByText("Answer to 1-iq-1.")).toBeInTheDocument();
        expect(screen.getByText("A point")).toBeInTheDocument();
        expect(screen.getByText("Review:")).toBeInTheDocument();

        const followUp = screen.getByText("Then this.");
        expect(followUp).not.toBeVisible();
        fireEvent.click(within(cards()[0]).getByRole("button", { name: "Show answer" }));
        expect(followUp).toBeVisible();
        fireEvent.click(within(cards()[0]).getAllByRole("button", { name: "Hide answer" })[1]);
        expect(followUp).not.toBeVisible();

        fireEvent.click(within(cards()[0]).getByRole("button", { name: "Hide answer" }));
        expect(screen.queryByText("Answer to 1-iq-1.")).not.toBeInTheDocument();
    });

    it("counts the ratings, filters by them and clears one to try again", () => {
        const { store } = open();
        expect(screen.getByText(/0 known · 0 to review · 2 not rated/)).toBeInTheDocument();
        show(0);
        fireEvent.click(screen.getByRole("button", { name: "I knew it", pressed: false }));
        expect(store.getState().progress.interviewRatings["1-iq-1"]).toBe("known");
        expect(screen.getByText(/1 known · 0 to review · 1 not rated/)).toBeInTheDocument();

        filter("Not rated");
        expect(cards()).toHaveLength(1);
        filter("Review again");
        expect(screen.getByText("No questions match this filter.")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Show all answers" })).toBeDisabled();

        filter("I knew it");
        expect(cards()).toHaveLength(1);
        fireEvent.click(screen.getByRole("button", { name: /Try again/ }));
        // Still listed under the filter it was found with, closed and unrated.
        expect(cards()).toHaveLength(1);
        expect(store.getState().progress.interviewRatings["1-iq-1"]).toBeUndefined();
        expect(screen.queryByText("Answer to 1-iq-1.")).not.toBeInTheDocument();
        show(0);
        fireEvent.click(screen.getByRole("button", { name: /Try again/ }));
    });

    it("opens and closes all shown answers, and finds them again in the same visit", () => {
        const first = open();
        fireEvent.click(screen.getByRole("button", { name: "Show all answers" }));
        expect(screen.getByText("Answer to 1-iq-2.")).toBeInTheDocument();
        first.unmount();
        open(first.store);
        fireEvent.click(screen.getByRole("button", { name: "Hide all answers" }));
        expect(screen.queryByText("Answer to 1-iq-2.")).not.toBeInTheDocument();
    });

    it("asks Claude about a question", () => {
        open();
        fireEvent.click(screen.getByRole("button", { name: "Discuss Question 2 with Claude" }));
        const link = screen.getAllByRole("link").find((a) => a.classList.contains("discuss-item"))!;
        expect(decodeURIComponent(link.getAttribute("href")!)).toContain("Why 1-iq-2?");
    });
});

describe("TopicInterview", () => {
    it("shows a topic's questions with the part each covers, and opens them all", () => {
        renderApp(<TopicInterview module={module} topicId="1.1.1" questions={INTERVIEW.questions} />);
        expect(screen.getByText(CONTENT.children.length ? "Integers" : "")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Show all answers" }));
        expect(screen.getByText("Answer to 1-iq-2.")).toBeInTheDocument();
        expect(screen.queryByText("Review:")).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Hide all answers" }));
        show(0);
        fireEvent.click(screen.getByRole("button", { name: /Try again ?question 1/ }));
        expect(screen.queryByText("Answer to 1-iq-1.")).not.toBeInTheDocument();
        show(1);
        fireEvent.click(within(cards()[1]).getByRole("button", { name: "Hide answer" }));
    });
});
