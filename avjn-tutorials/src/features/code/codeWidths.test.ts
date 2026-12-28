import { FACTORY_CODE_WIDTH } from "../settings/fontSettingsSlice";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => vi.resetModules());

const load = () => import("./codeWidths");

describe("codeKey", () => {
    it("is the FNV-1a hash that the format script writes", async () => {
        const { codeKey } = await load();

        expect(codeKey("")).toBe("811c9dc5");
        expect(codeKey("a")).toBe("e40c292c");
    });
});

describe("useCodeAtWidth", () => {
    it("shows the content's own code at the factory width, without loading", async () => {
        const fetch = vi.spyOn(window, "fetch");
        const { useCodeAtWidth } = await load();

        const { result } = renderHook(() => useCodeAtWidth("var x;", FACTORY_CODE_WIDTH));

        expect(result.current).toBe("var x;");
        expect(fetch).not.toHaveBeenCalled();
    });

    it("swaps in the snippet formatted for another width, once it arrives", async () => {
        const { useCodeAtWidth, codeKey } = await load();
        vi.spyOn(window, "fetch").mockResolvedValue(new Response(JSON.stringify({ [codeKey("var x;")]: "var\nx;" })));

        const { result } = renderHook(() => useCodeAtWidth("var x;", 40));

        await waitFor(() => expect(result.current).toBe("var\nx;"));
    });

    it("keeps the factory layout when the file can't be loaded, and tries again", async () => {
        const fetch = vi.spyOn(window, "fetch").mockResolvedValue(new Response("", { status: 404 }));
        const { useCodeAtWidth, preloadCodeWidth } = await load();

        const { result } = renderHook(() => useCodeAtWidth("var x;", 40));
        expect(result.current).toBe("var x;");

        await waitFor(() => {
            preloadCodeWidth(40);
            expect(fetch.mock.calls.length).toBeGreaterThan(1);
        });
    });
});
