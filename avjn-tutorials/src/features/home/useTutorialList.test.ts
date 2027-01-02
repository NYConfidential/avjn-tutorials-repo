import { TUTORIALS } from "../../app/tutorials";
import { useTutorialList } from "./useTutorialList";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

let fails = false;
const load = vi.fn();
vi.mock("../../app/data/api", () => ({
    loadTutorialListFromApi: async (signal: AbortSignal) => {
        load(signal);
        if (fails) {
            throw new Error("down");
        }
        return listed;
    },
}));

const listed = [
    { id: "claude", title: "Claude Tutorial", description: "From the database" },
    { id: "csharp", title: "Retired C#" },
    { id: "react", title: "Retired React" },
    { id: "chatgpt", title: "Retired ChatGPT tutorial" },
    { id: "chatgpt-v2", title: "Retired review edition" },
    { id: "chatgpt-v3", title: "Old database title for the current tutorial" },
];

beforeEach(() => {
    fails = false;
    load.mockClear();
});

describe("useTutorialList", () => {
    it("replaces the files list with registered API tutorials and the current static edition", async () => {
        const { result } = renderHook(() => useTutorialList());

        expect(result.current.source).toBe("asking-api");
        expect(result.current.tutorials.length).toBeGreaterThan(1);

        await waitFor(() => expect(result.current.source).toBe("api"));
        // The API's list, then the tutorials that only exist as files.
        const filesOnly = TUTORIALS.filter((entry) => entry.staticOnly).map((entry) => entry.id);
        expect(result.current.tutorials.map((entry) => entry.id)).toEqual(["claude", ...filesOnly]);
        expect(result.current.tutorials[0]).toEqual({ ...listed[0], title: "Claude" });
        expect(result.current.tutorials.filter((entry) => entry.id.startsWith("chatgpt"))).toEqual([
            expect.objectContaining({ id: "chatgpt-v3", title: "ChatGPT" }),
        ]);
    });

    it("stays with the files' list when the API fails", async () => {
        fails = true;
        vi.spyOn(console, "warn").mockImplementation(() => {});

        const { result } = renderHook(() => useTutorialList());

        await waitFor(() => expect(result.current.source).toBe("api-failed"));
        expect(result.current.tutorials.length).toBeGreaterThan(1);
    });

    it("leaves the API when the reader picks static, and asks again on the way back", async () => {
        const { result } = renderHook(() => useTutorialList());
        await waitFor(() => expect(result.current.source).toBe("api"));
        const signal = load.mock.calls[0][0] as AbortSignal;

        act(() => result.current.setUseApi(false));
        expect(result.current.source).toBe("files");
        expect(signal.aborted).toBe(true);
        expect(localStorage.getItem("tutorial:data-source")).toBe("static");

        act(() => result.current.setUseApi(true));
        await waitFor(() => expect(result.current.source).toBe("api"));
        expect(load).toHaveBeenCalledTimes(2);
    });
});
