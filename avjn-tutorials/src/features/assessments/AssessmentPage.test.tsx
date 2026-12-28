import { CURRICULUM, INTERVIEW, loadedStore, renderApp, stubLayout } from "../../test/content";
import { assessmentAnchorSelected, assessmentSelected } from "../curriculum/curriculumSlice";
import { AssessmentPage } from "./AssessmentPage";
import { fetchAssessmentFile } from "./assessmentsSlice";
import { screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
    stubLayout();
    vi.stubGlobal("fetch", () => Promise.resolve(new Response("", { status: 404 })));
    return () => vi.unstubAllGlobals();
});

function open(kind: "quizzes" | "interview", moduleId = "1", store = loadedStore()) {
    store.dispatch(assessmentSelected({ moduleId, kind }));
    return renderApp(<AssessmentPage />, store);
}

describe("AssessmentPage", () => {
    it("shows nothing when no such page is picked", () => {
        expect(renderApp(<AssessmentPage />).container).toBeEmptyDOMElement();
    });

    it("shows a module's quizzes or interview questions under its title", () => {
        const { unmount } = open("quizzes");
        expect(screen.getByRole("heading", { name: /Quizzes/ })).toBeInTheDocument();
        expect(screen.getByText("2 quizzes · 0 taken")).toBeInTheDocument();
        unmount();
        open("interview");
        expect(screen.getByText("Why 1-iq-1?")).toBeInTheDocument();
    });

    it("says when a module's questions aren't written", () => {
        open("interview", "2");
        expect(screen.getByText("This module's interview questions haven't been written yet.")).toBeInTheDocument();
    });

    it("says it is loading, then why it could not", async () => {
        const module = { ...CURRICULUM.modules[0], quizFile: "quizzes/none.json" };
        open("quizzes", "1", loadedStore({ ...CURRICULUM, modules: [module] }));
        expect(screen.getByText("Loading quizzes…")).toBeInTheDocument();
        expect(await screen.findByText(/none\.json|404/)).toBeInTheDocument();
    });

    it("notes when the API didn't answer", () => {
        const store = loadedStore();
        store.dispatch(fetchAssessmentFile.fulfilled({ ...INTERVIEW, fromFiles: true }, "again", "interview/module-01.json"));
        open("interview", "1", store);
        expect(screen.getByText(/The API didn't answer/)).toBeInTheDocument();
    });

    it("rings a linked question", async () => {
        const store = loadedStore();
        store.dispatch(assessmentAnchorSelected({ moduleId: "1", kind: "interview", anchorId: "1-iq-2" }));
        renderApp(<AssessmentPage />, store);
        expect(document.getElementById("1-iq-2")).toBeInTheDocument();
        await waitFor(() => expect(Element.prototype.scrollIntoView).toHaveBeenCalled());
    });
});
