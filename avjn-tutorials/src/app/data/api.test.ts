import { beforeEach, describe, expect, it, vi } from "vitest";

let api: typeof import("./api");
let wait: typeof import("./apiWait");
const reply = (status = 200) => new Response("[]", { status });

beforeEach(async () => {
    vi.resetModules();
    api = await import("./api");
    wait = await import("./apiWait");
});

describe("calls to the API", () => {
    it("asks for the open tutorial's parts", async () => {
        const fetch = vi.spyOn(window, "fetch").mockImplementation(async () => reply());

        await api.loadPartFromApi("lessons/2");
        await api.loadCurriculumFromApi();

        expect(fetch.mock.calls.map(([url]) => String(url).split("/api/")[1])).toEqual([
            "tutorials/csharp-v2/lessons/2",
            "tutorials/csharp-v2/curriculum",
        ]);
    });

    it.each([429, 500, 503])("stops asking for a minute after HTTP %i", async (status) => {
        const fetch = vi.spyOn(window, "fetch").mockResolvedValue(reply(status));
        const now = vi.spyOn(Date, "now").mockReturnValue(1_000);

        await expect(api.loadPartFromApi("types")).rejects.toThrow(`HTTP ${status}`);
        await expect(api.loadPartFromApi("types")).rejects.toThrow("less than a minute ago");
        expect(fetch).toHaveBeenCalledOnce();

        fetch.mockResolvedValue(reply());
        now.mockReturnValue(1_000 + api.PAUSE_MS);
        await expect(api.loadPartFromApi("types")).resolves.toEqual([]);
    });

    it("goes on asking after an answer that lacks just this one thing", async () => {
        const fetch = vi.spyOn(window, "fetch").mockImplementation(async () => reply(404));

        await expect(api.loadPartFromApi("types")).rejects.toThrow("HTTP 404");
        await expect(api.loadPartFromApi("types")).rejects.toThrow("HTTP 404");
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it("doesn't ask once the reader chose the static files", async () => {
        const fetch = vi.spyOn(window, "fetch");
        wait.useStaticFiles();

        await expect(api.loadPartFromApi("types")).rejects.toThrow("the static files were chosen");
        expect(fetch).not.toHaveBeenCalled();
    });

    it("has only a few calls on their way at once", async () => {
        const answers: ((response: Response) => void)[] = [];
        vi.spyOn(window, "fetch").mockImplementation(() => new Promise((resolve) => answers.push(resolve)));

        const calls = Array.from({ length: api.AT_ONCE + 2 }, () => api.loadPartFromApi("types"));
        await vi.waitFor(() => expect(answers).toHaveLength(api.AT_ONCE));

        for (let i = 0; i < calls.length; i++) {
            await vi.waitFor(() => expect(answers.length).toBeGreaterThan(i));
            expect(answers.length).toBeLessThanOrEqual(api.AT_ONCE + i);
            answers[i](reply());
        }
        await expect(Promise.all(calls)).resolves.toHaveLength(api.AT_ONCE + 2);
    });

    it("lets the front page's check ignore a pause", async () => {
        const fetch = vi.spyOn(window, "fetch").mockResolvedValueOnce(reply(500));
        await expect(api.loadTutorialListFromApi(new AbortController().signal)).rejects.toThrow();

        fetch.mockResolvedValueOnce(reply());
        await expect(api.loadTutorialListPatiently()).resolves.toEqual([]);
    });
});
