import { CURRICULUM, loadedStore, renderApp } from "../../test/content";
import { practiceSpotSet } from "../curriculum/curriculumSlice";
import { SectionPractice } from "./SectionPractice";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("SectionPractice", () => {
    it("counts a section's questions and opens the panel at the first", () => {
        const { store } = renderApp(<SectionPractice id="1.1.1.1" />);
        fireEvent.click(screen.getByRole("button", { name: "Quiz on S1, 2 questions" }));
        expect(store.getState().curriculum.selectedNodeId).toBe("1.1.1.quizzes/1-quiz-1-q1");
        expect(store.getState().curriculum.practiceFrom).toBe("1.1.1.1");
    });

    it("returns to the question the reader left to read about", () => {
        const store = loadedStore();
        store.dispatch(practiceSpotSet("1-quiz-2-q1"));
        renderApp(<SectionPractice id="1.1.1.1" />, store);
        fireEvent.click(screen.getByRole("button", { name: /^Quiz on/ }));
        expect(store.getState().curriculum.selectedNodeId).toBe("1.1.1.quizzes/1-quiz-2-q1");
    });

    it("opens everything from the top under the topic's own title", () => {
        const { store } = renderApp(<SectionPractice id="1.1.1" />);
        fireEvent.click(screen.getByRole("button", { name: /^Interview on T1, 2/ }));
        expect(store.getState().curriculum.selectedNodeId).toBe("1.1.1.interview");
        expect(store.getState().curriculum.practiceFrom).toBeNull();
    });

    it("shows nothing for a part with no questions, or a module without topic questions", () => {
        expect(renderApp(<SectionPractice id="1.1.2.1" />).container).toBeEmptyDOMElement();

        const curriculum = { ...CURRICULUM, modules: [{ ...CURRICULUM.modules[0], topicPractice: false }] };
        expect(renderApp(<SectionPractice id="1.1.1.1" />, loadedStore(curriculum)).container).toBeEmptyDOMElement();
    });
});
