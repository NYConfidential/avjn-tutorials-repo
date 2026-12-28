import { appStore, renderApp } from "../../test/content";
import { LevelLabel } from "./LevelLabel";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("LevelLabel", () => {
    it("shows its own label or the whole path, spelled out on hover", () => {
        renderApp(
            <>
                <LevelLabel id="13.5.2.1.1" />
                <LevelLabel id="13.5" variant="path" />
                <LevelLabel id="13.quizzes" />
            </>,
            appStore(),
        );
        expect(screen.getByText("s1.1")).toHaveAttribute("data-level", "5");
        expect(screen.getByText("M13.L5")).toHaveAttribute("title", "M13.L5 — Module 13 › Lesson 5");
        expect(screen.getByText("Q")).toHaveClass("level-quizzes");
    });

    it("as a button shows its item in the contents menu", () => {
        const { store } = renderApp(<LevelLabel id="13.5" reveal />, appStore());
        fireEvent.click(screen.getByRole("button", { name: /show Module 13 › Lesson 5 in the contents menu/ }));
        expect(store.getState().curriculum.activeNodeId).toBe("13.5");
    });
});
