import { loadCurriculumFromJson, tutorialListFromJson } from "./json";
import { describe, expect, it, vi } from "vitest";

describe("loading from the files", () => {
    it("reads the curriculum file, and needs none for the list of tutorials", async () => {
        const fetch = vi.spyOn(window, "fetch").mockResolvedValue(new Response('{"modules":[]}'));

        await expect(loadCurriculumFromJson()).resolves.toEqual({ modules: [] });
        expect(fetch).toHaveBeenCalledWith("/content/csharp-v2/curriculum.json");
        expect(tutorialListFromJson.map((t) => t.id)).toContain("csharp-v2");
    });
});
