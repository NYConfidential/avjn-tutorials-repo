import { loadedStore, renderApp } from "../../test/content";
import { assessmentSelected } from "../curriculum/curriculumSlice";
import { RefText } from "./RefText";
import { act, fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const follow = vi.hoisted(() => vi.fn((_path: string, _back: string, _link: HTMLElement, navigate: () => void) => navigate()));
vi.mock("../navigation/history", () => ({ followReference: follow }));

describe("RefText", () => {
    it("shows text without references as it is", () => {
        const { container } = renderApp(<RefText text="Plain words." />);
        expect(container.textContent).toBe("Plain words.");
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });
});

describe("RefText links", () => {
    it("links the places the outline has, and leaves the rest as text", () => {
        renderApp(<RefText text="See M1, M1.L1, M1.L1.T2.S1, M1.L9, M1.L1.T9, M2 and M9." />);
        expect(screen.getAllByRole("link").map((a) => a.textContent)).toEqual(["M1", "M1.L1", "M1.L1.T2.S1"]);
        expect(screen.getByRole("link", { name: "M1.L1" })).toHaveAttribute("title", "M1.L1: Values");
    });

    it.each([
        ["lesson page", "", "Quizzes"],
        ["subsection", "subsection", "s1.1"],
        ["quiz panel", "practice-panel", "Quiz"],
        ["interview panel", "practice-panel interview-card", "Interview Questions"],
        ["interview page", "assessment-interview", "Interview Questions"],
    ])("follows one from a %s, naming the way back", (_from, holder, back) => {
        const [outer, inner] = holder.split(" ");

        const { store } = renderApp(
            <div className={outer} id={holder === "subsection" ? "1.1.1.1.1" : undefined}>
                <div className={inner}>
                    <RefText text="M1.L1" />
                </div>
            </div>,
            loadedStore(),
        );

        // A quiz page, where no lesson is showing to name the way back after.
        act(() => void store.dispatch(assessmentSelected({ moduleId: "1", kind: "quizzes" })));
        fireEvent.click(screen.getByRole("link"));
        expect(follow).toHaveBeenLastCalledWith("1.1", back, expect.anything(), expect.anything());
        expect(store.getState().curriculum.selectedNodeId).toBe("1.1");
    });

    it("leaves a click that asks for a new tab to the browser", () => {
        follow.mockClear();
        renderApp(<RefText text="M1" />);
        fireEvent.click(screen.getByRole("link"), { ctrlKey: true });
        expect(follow).not.toHaveBeenCalled();
    });
});
