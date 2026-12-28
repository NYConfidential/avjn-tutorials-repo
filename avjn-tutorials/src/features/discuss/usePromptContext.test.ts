import { newStore, renderStoreHook } from "../../test/hooks";
import type { ModuleContent } from "../../types/lesson";
import { fetchModuleContent } from "../content/lessonsSlice";
import { usePromptContext } from "./usePromptContext";
import { describe, expect, it } from "vitest";

const content = {
    id: "1",
    level: "module",
    title: "Basics",
    children: [{ id: "1.2", level: "lesson", title: "Types", children: [] }],
} as unknown as ModuleContent;

describe("usePromptContext", () => {
    it("names every level down to the node, as the path, the titles and the badges", () => {
        const store = newStore();
        store.dispatch(fetchModuleContent.fulfilled(content, "test", { id: "1", contentFile: "f" }));

        const { result } = renderStoreHook(() => usePromptContext("1.2"), undefined, store);

        expect(result.current).toEqual({
            path: "M1.L2",
            trail: ["M1: Basics", "M1.L2: Types"],
            crumbs: ["M1 Basics", "L2 Types"],
        });
    });

    it("has only the path before the module has loaded", () => {
        expect(renderStoreHook(() => usePromptContext("1.2")).result.current).toEqual({ path: "M1.L2", trail: [], crumbs: [] });
    });
});
