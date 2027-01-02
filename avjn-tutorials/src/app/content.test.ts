import { contentUrl, fetchJson } from "./content";
import { describe, expect, it, vi } from "vitest";

describe("content files", () => {
    it("are read from the open tutorial's folder", async () => {
        const fetch = vi.spyOn(window, "fetch").mockResolvedValue(new Response('{"a":1}'));

        await expect(fetchJson("types.json")).resolves.toEqual({ a: 1 });
        expect(fetch).toHaveBeenCalledWith(contentUrl("types.json"));
        expect(contentUrl("types.json")).toBe("/content/csharp-v2/types.json");
    });

    it("say which file couldn't be loaded", async () => {
        vi.spyOn(window, "fetch").mockResolvedValue(new Response("", { status: 500 }));

        await expect(fetchJson("types.json")).rejects.toThrow("Could not load types.json (HTTP 500)");
    });
});
