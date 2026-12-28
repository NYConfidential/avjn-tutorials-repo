import { renderStoreHook } from "../../test/hooks";
import type { CurriculumModule } from "../../types/curriculum";
import { useTopicPractice } from "./useTopicPractice";
import { waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const module = { quizFile: "quizzes/module-01.json", interviewFile: "interview/module-01.json" } as CurriculumModule;

describe("useTopicPractice", () => {
    it("loads both files, and is settled once neither is on its way", async () => {
        localStorage.setItem("tutorial:data-source", "static");
        vi.spyOn(window, "fetch").mockImplementation(async (url) =>
            String(url).includes("quizzes") ? new Response('{"quizzes":[]}') : new Response("", { status: 404 }),
        );

        const { result } = renderStoreHook(() => useTopicPractice(module));
        expect(result.current.settled).toBe(false);

        await waitFor(() => expect(result.current.settled).toBe(true));
        expect(result.current.quizzes?.status).toBe("succeeded");
        expect(result.current.interview?.status).toBe("failed");
    });

    it("loads nothing without a module", () => {
        const fetch = vi.spyOn(window, "fetch");

        const { result } = renderStoreHook(() => useTopicPractice(null));

        expect(result.current.settled).toBe(true);
        expect(fetch).not.toHaveBeenCalled();
    });
});
