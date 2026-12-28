import { newStore, renderStoreHook } from "../../test/hooks";
import { OUTLINE } from "../../test/render";
import { fetchCurriculum } from "./curriculumSlice";
import { useCurriculum } from "./useCurriculum";
import { waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const loaded = (source: "api" | "api-failed") => {
    const store = newStore();
    store.dispatch(fetchCurriculum.fulfilled({ curriculum: OUTLINE, source }, "test"));
    return renderStoreHook(() => useCurriculum(), undefined, store).result.current;
};

describe("useCurriculum", () => {
    it("loads the modules the first time it is used", async () => {
        localStorage.setItem("tutorial:data-source", "static");
        const fetch = vi.spyOn(window, "fetch").mockImplementation(async () => new Response(JSON.stringify(OUTLINE)));

        const { result, store } = renderStoreHook(() => useCurriculum());
        expect(result.current.loadingText).toBe("Loading curriculum…");
        await waitFor(() => expect(result.current.data).toEqual(OUTLINE));
        renderStoreHook(() => useCurriculum(), undefined, store);

        expect(fetch).toHaveBeenCalledOnce();
        expect(result.current.sourceNote).toBeNull();
    });

    it("says so when the API didn't answer", () => {
        expect(loaded("api-failed").sourceNote).toMatchObject({ tone: "error" });
        expect(loaded("api").sourceNote).toBeNull();
    });
});
