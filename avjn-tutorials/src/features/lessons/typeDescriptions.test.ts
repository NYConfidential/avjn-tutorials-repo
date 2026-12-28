import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
    vi.resetModules();
    localStorage.setItem("tutorial:data-source", "static");
});

describe("fetchDescriptions", () => {
    it("loads them once, and again after a failure", async () => {
        const fetch = vi.spyOn(window, "fetch").mockResolvedValueOnce(new Response("", { status: 500 }));
        const { fetchDescriptions } = await import("./typeDescriptions");
        await expect(fetchDescriptions()).rejects.toThrow("HTTP 500");

        fetch.mockResolvedValueOnce(new Response('{"A":"a"}'));
        await expect(fetchDescriptions()).resolves.toEqual({ A: "a" });
        await fetchDescriptions();
        expect(fetch).toHaveBeenCalledTimes(2);
    });
});
