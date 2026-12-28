import { beforeEach, describe, expect, it, vi } from "vitest";

const curriculum = { version: 1, title: "T", modules: [] };
const api = vi.fn();

vi.mock("../../app/data/api", () => ({ loadCurriculumFromApi: () => api() }));

beforeEach(() => {
    api.mockReset();
    vi.spyOn(window, "fetch").mockImplementation(async () => new Response(JSON.stringify(curriculum)));
});

async function load() {
    const { loadCurriculum } = await import("./loadCurriculum");
    return loadCurriculum();
}

describe("loadCurriculum", () => {
    it("asks the API first", async () => {
        api.mockResolvedValue(curriculum);

        await expect(load()).resolves.toEqual({ curriculum, source: "api" });
        expect(window.fetch).not.toHaveBeenCalled();
    });

    it("falls back on the files, and says the API failed", async () => {
        api.mockRejectedValue(new Error("down"));
        vi.spyOn(console, "warn").mockImplementation(() => {});

        await expect(load()).resolves.toEqual({ curriculum, source: "api-failed" });
    });

    it("leaves the API alone when the reader chose static", async () => {
        localStorage.setItem("tutorial:data-source", "static");

        await expect(load()).resolves.toEqual({ curriculum, source: "files" });
        expect(api).not.toHaveBeenCalled();
    });
});
