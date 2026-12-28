import { fetchChosen } from "./chosen";
import { describe, expect, it, vi } from "vitest";

vi.mock("./fromApi", () => ({ fetchFromApi: async (file: string) => `api:${file}` }));

describe("fetchChosen", () => {
    it("goes to the API unless the reader chose static", async () => {
        await expect(fetchChosen("types.json")).resolves.toBe("api:types.json");

        localStorage.setItem("tutorial:data-source", "static");
        vi.spyOn(window, "fetch").mockResolvedValue(new Response('"file"'));
        await expect(fetchChosen("types.json")).resolves.toBe("file");
    });
});
