import reducer, { fetchAssessmentFile } from "./assessmentsSlice";
import { configureStore } from "@reduxjs/toolkit";
import { beforeEach, describe, expect, it, vi } from "vitest";

const FILE = "quizzes/module-01.json";
const newStore = () => configureStore({ reducer: { assessments: reducer } });
const answer = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

beforeEach(() => localStorage.setItem("tutorial:data-source", "static"));

describe("fetchAssessmentFile", () => {
    it("asks for a file once", async () => {
        const fetch = vi.spyOn(window, "fetch").mockResolvedValue(answer(200, { quizzes: [] }));
        const store = newStore();

        await Promise.all([store.dispatch(fetchAssessmentFile(FILE)), store.dispatch(fetchAssessmentFile(FILE))]);
        await store.dispatch(fetchAssessmentFile(FILE));

        expect(fetch).toHaveBeenCalledOnce();
        expect(store.getState().assessments.byFile[FILE]).toMatchObject({ status: "succeeded", data: { quizzes: [] } });
    });

    it("says why it failed, and tries again when asked again", async () => {
        const fetch = vi.spyOn(window, "fetch").mockResolvedValueOnce(answer(404, {}));
        const store = newStore();

        await store.dispatch(fetchAssessmentFile(FILE));
        expect(store.getState().assessments.byFile[FILE]).toMatchObject({
            status: "failed",
            error: `Could not load ${FILE} (HTTP 404)`,
        });

        fetch.mockResolvedValueOnce(answer(200, { quizzes: [] }));
        await store.dispatch(fetchAssessmentFile(FILE));
        expect(store.getState().assessments.byFile[FILE].status).toBe("succeeded");
    });
});
