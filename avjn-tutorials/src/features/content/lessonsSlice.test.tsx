/** A module's lessons from the API, with a fake one in place of fetch: nothing here calls the live API. */
import type { ModuleContent } from "../../types/lesson";
import { ModuleLoading, WAKING_AFTER_MS } from "../lessons/ModuleLoading";
import lessonsReducer, { fetchModuleContent } from "./lessonsSlice";
import { configureStore } from "@reduxjs/toolkit";
import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const MODULE = { id: "1", contentFile: "lessons/module-01.json" };

function moduleNamed(title: string): ModuleContent {
    return { id: "1", level: "module", title, parentId: null, children: [] };
}

/** Answers the site's files, and leaves what the API does to the test. */
function fakeFetch(api: (signal: AbortSignal) => Promise<Response>) {
    const fetch = vi.fn((input: string, init?: RequestInit) => {
        if (input.includes("/api/")) {
            return api(init!.signal!);
        }

        return Promise.resolve(Response.json(input.endsWith("types.json") ? {} : moduleNamed("From the file")));
    });

    vi.stubGlobal("fetch", fetch);
    return () => fetch.mock.calls.map(([url]) => url).filter((url) => url.includes("/api/"));
}

async function load() {
    const store = configureStore({ reducer: { lessons: lessonsReducer } });
    const loading = store.dispatch(fetchModuleContent(MODULE));
    return { loading, entry: () => store.getState().lessons.byModuleId["1"] };
}

describe("a module's lessons with the switch on API", () => {
    beforeEach(() => {
        localStorage.setItem("tutorial:source", "api");
        vi.spyOn(console, "warn").mockImplementation(() => {});
    });
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it("come from the API", async () => {
        const apiCalls = fakeFetch(async () => Response.json(moduleNamed("From the API")));
        const { loading, entry } = await load();
        await loading;

        expect(entry().content?.title).toBe("From the API");
        expect(apiCalls()).toEqual([
            expect.stringMatching(/\/tutorials\/[^/]+\/lessons\/1$/),
            expect.stringMatching(/\/tutorials\/[^/]+\/types$/),
        ]);
    });

    it("come from the file when the API has none (404)", async () => {
        fakeFetch(async () => new Response(null, { status: 404 }));
        const { loading, entry } = await load();
        await loading;

        expect(entry().content?.title).toBe("From the file");
    });

    it("come from the file when the API takes too long", async () => {
        const timeout = new AbortController();
        vi.spyOn(AbortSignal, "timeout").mockReturnValue(timeout.signal);

        const apiCalls = fakeFetch(
            (signal) => new Promise((_resolve, reject) => signal.addEventListener("abort", () => reject(signal.reason))),
        );

        const { loading, entry } = await load();
        await vi.waitFor(() => expect(apiCalls()).toHaveLength(1));
        expect(entry().status).toBe("loading");

        timeout.abort(new DOMException("Timed out", "TimeoutError"));
        await loading;

        expect(entry().content?.title).toBe("From the file");
        expect(AbortSignal.timeout).toHaveBeenCalledWith(10_000);
    });

    it("say the server is waking up when the wait is long", () => {
        vi.useFakeTimers();
        render(<ModuleLoading title="First module" />);
        expect(screen.getByRole("status")).not.toHaveTextContent("waking up");

        act(() => vi.advanceTimersByTime(WAKING_AFTER_MS));
        expect(screen.getByRole("status")).toHaveTextContent("The server is waking up");
    });
});

describe("a module's lessons with the switch on Static", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("come from the file, without asking the API", async () => {
        const apiCalls = fakeFetch(async () => Response.json(moduleNamed("From the API")));
        const { loading, entry } = await load();
        await loading;

        expect(entry().content?.title).toBe("From the file");
        expect(apiCalls()).toEqual([]);
    });
});
