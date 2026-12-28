import { OUTLINE } from "../../test/render";
import reducer, {
    assessmentAnchorSelected,
    assessmentSelected,
    type CurriculumState,
    fetchCurriculum,
    locationPath,
    locationRestored,
    menuLeft,
    menuRevealRequested,
    nodeInView,
    nodeSelected,
    panelClosed,
    quizOpened,
    selectSelectedAssessmentModule,
    selectSelectedPage,
} from "./curriculumSlice";
import { describe, expect, it } from "vitest";

const empty = reducer(undefined, { type: "init" });
const run = (...actions: Parameters<typeof reducer>[1][]) => actions.reduce(reducer, empty);
const loaded = fetchCurriculum.fulfilled({ curriculum: OUTLINE, source: "files" }, "test");
const rootState = (curriculum: CurriculumState) => ({ curriculum }) as Parameters<typeof selectSelectedPage>[0];

describe("picking a place", () => {
    it("opens the page that shows the node, and counts each pick", () => {
        const state = run(nodeSelected("1.1.2.3"), nodeSelected("1.1.2.3"));

        expect(state).toMatchObject({ selectedPageId: "1.1.2", activeNodeId: "1.1.2.3", navigationCount: 2 });
        expect(locationPath(state)).toBe("1.1.2.3");
    });

    it("names a module's pages, quizzes and questions by their path", () => {
        expect(locationPath(run(assessmentSelected({ moduleId: "1", kind: "interview" })))).toBe("1.interview");
        expect(locationPath(run(quizOpened({ moduleId: "1", quizId: "1-quiz-1" })))).toBe("1.quizzes/1-quiz-1");
        expect(locationPath(run(quizOpened({ moduleId: "1", quizId: null })))).toBe("1.quizzes");
        const question = assessmentAnchorSelected({ moduleId: "1", kind: "quizzes", anchorId: "1-quiz-1-q2" });
        expect(locationPath(run(question))).toBe("1.quizzes/1-quiz-1-q2");
        expect(locationPath(empty)).toBe("");
    });

    it("goes back to the page when its panel is closed", () => {
        const state = run(nodeSelected("2.1.1.quizzes"), panelClosed());

        expect(state.selectedNodeId).toBe("2.1.1");
        expect(state.keptAt).toBe(state.navigationCount);
    });
});

describe("locationRestored", () => {
    const scroll = { top: 40, stacked: false };

    it("brings back the highlight and the scroll position", () => {
        const state = run(locationRestored({ path: "1.1.1", activeNodeId: "1.1.1.2", scroll, leavingMenu: true }));

        expect(state).toMatchObject({ selectedNodeId: "1.1.1", activeNodeId: "1.1.1.2", restore: scroll, menuLeftCount: 1 });
        expect(reducer(state, nodeSelected("1.1.2")).restore).toBeNull();
    });

    it("restores a module's page", () => {
        const state = run(locationRestored({ path: "1.quizzes/1-quiz-1" }));

        expect(state.selectedAssessment).toEqual({ moduleId: "1", kind: "quizzes" });
    });

    it("shows nothing picked for no place", () => {
        const state = run(nodeSelected("1.1.1"), locationRestored({ path: "" }));

        expect(state).toMatchObject({ selectedPageId: null, selectedNodeId: null, activeNodeId: null });
    });
});

describe("the menu", () => {
    it("shows and highlights an item without moving the page", () => {
        const state = run(nodeSelected("1.1.1"), menuRevealRequested("1.2"), menuLeft(), nodeInView("1.2.1"));

        expect(state).toMatchObject({ selectedPageId: "1.1.1", activeNodeId: "1.2.1", revealCount: 1, menuLeftCount: 1 });
    });
});

describe("loading and selectors", () => {
    it("finds the selected page and module", () => {
        const state = run(loaded, nodeSelected("1.1.2"));
        expect(selectSelectedPage(rootState(state))?.title).toBe("Second topic");
        expect(selectSelectedAssessmentModule(rootState(state))).toBeNull();

        const quizzes = reducer(state, assessmentSelected({ moduleId: "2", kind: "quizzes" }));
        expect(selectSelectedAssessmentModule(rootState(quizzes))?.module.title).toBe("Second module");
    });

    it("keeps the error when loading fails", () => {
        const state = run(fetchCurriculum.pending("id"), fetchCurriculum.rejected(new Error("offline"), "id"));

        expect(state).toMatchObject({ status: "failed", error: "offline" });
    });
});

describe("the start of a tutorial", () => {
    it("shows the first module with nothing picked, so it has no address", () => {
        const state = run(loaded);
        expect(state).toMatchObject({ selectedPageId: "1", activeNodeId: "1", selectedNodeId: null, navigationCount: 0 });
        expect(locationPath(state)).toBe("");
    });

    it("comes back to it on Back to before any pick", () => {
        const state = run(loaded, nodeSelected("1.1.1"), locationRestored({ path: "" }));
        expect(state).toMatchObject({ selectedPageId: "1", selectedNodeId: null });
    });

    it("leaves a place a link picked before the modules arrived", () => {
        expect(run(nodeSelected("1.1.1"), loaded).selectedPageId).toBe("1.1.1");
    });
});
