import { appStore, CONTENT, CURRICULUM, loadedStore, renderApp } from "../../test/content";
import { assessmentSelected, fetchCurriculum, nodeSelected } from "../curriculum/curriculumSlice";
import { HeaderSource } from "./HeaderSource";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ chosen: true }));
vi.mock("../../app/data/source", () => ({ apiChosen: () => api.chosen }));

beforeEach(() => void (api.chosen = true));

const text = (store: ReturnType<typeof appStore>) => renderApp(<HeaderSource />, store).container.textContent;

describe("HeaderSource", () => {
    it("says API, or Static when the reader chose the files", () => {
        expect(text(loadedStore())).toBe("(API)");
        api.chosen = false;
        expect(text(loadedStore())).toBe("(Static)");
    });

    it("says Static when the files stood in for the outline", () => {
        const store = appStore();
        store.dispatch(fetchCurriculum.fulfilled({ curriculum: CURRICULUM, source: "api-failed" }, "test"));
        expect(text(store)).toBe("(Static)");
    });

    it("goes by the open page or questions once they are loaded", () => {
        const page = loadedStore(CURRICULUM, { ...CONTENT, fromFiles: true });
        page.dispatch(nodeSelected("1.1.1"));
        expect(text(page)).toBe("(Static)");

        for (const kind of ["quizzes", "interview"] as const) {
            const store = loadedStore();
            store.dispatch(assessmentSelected({ moduleId: "1", kind }));
            expect(text(store)).toBe("(API)");
        }
    });
});
