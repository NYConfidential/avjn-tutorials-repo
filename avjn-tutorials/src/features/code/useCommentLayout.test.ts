import { renderStoreHook, stubObservers } from "../../test/hooks";
import { useCommentLayout } from "./useCommentLayout";
import { waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
    stubObservers();
    Object.defineProperty(document, "fonts", { value: new EventTarget(), configurable: true });
});
afterEach(() => vi.unstubAllGlobals());

const box = () => {
    const pre = document.createElement("pre");
    pre.append(document.createElement("code"));
    return { current: pre };
};

describe("useCommentLayout", () => {
    it("lays out C# comments once the layout code has loaded", async () => {
        const ref = box();
        const { result } = renderStoreHook(() => useCommentLayout(ref, "csharp", 80));

        await waitFor(() => expect(result.current).toBeDefined());

        expect(result.current!(['<span class="hljs-comment">// hi</span>'], false)).toEqual([
            { html: '<span class="hljs-comment">// hi</span>', comment: true },
        ]);
    });

    it("leaves other languages' lines as they are", async () => {
        const ref = box();
        const { result } = renderStoreHook(() => useCommentLayout(ref, "bash", 80));

        await waitFor(() => expect(result.current).toBeDefined());

        expect(result.current!(["# hi"], false)).toBeNull();
    });
});
