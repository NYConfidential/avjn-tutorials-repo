import type { ModuleContent, TypeDeclaration } from "../../types/lesson";
import { beforeEach, describe, expect, it, vi } from "vitest";

const declaration = (type: string, namespace?: string, code?: string) => ({ type, namespace, code }) as TypeDeclaration;

beforeEach(() => {
    vi.resetModules();
    localStorage.setItem("tutorial:data-source", "static");
});

describe("type definitions", () => {
    it("fills each declaration's code into the module", async () => {
        const { fillDefinitions } = await import("./typeDefinitions");
        const declarations = [declaration("List<T>", "System"), declaration("Own", undefined, "class Own"), declaration("Gone")];

        const content = {
            level: "module",
            children: [{ level: "subsection", declarations }],
        } as unknown as ModuleContent;

        fillDefinitions(content, { "System.List<T>": "class List" });

        expect(declarations.map((d) => d.code)).toEqual(["class List", "class Own", ""]);
    });

    it("loads them once, and again after a failure", async () => {
        const fetch = vi.spyOn(window, "fetch").mockResolvedValueOnce(new Response("", { status: 500 }));
        const { fetchDefinitions } = await import("./typeDefinitions");
        await expect(fetchDefinitions()).rejects.toThrow("HTTP 500");

        fetch.mockResolvedValueOnce(new Response('{"A":"a"}'));
        await expect(fetchDefinitions()).resolves.toEqual({ A: "a" });
        await fetchDefinitions();
        expect(fetch).toHaveBeenCalledTimes(2);
    });
});
