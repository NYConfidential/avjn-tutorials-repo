import { fetchFromApi } from "./fromApi";
import { beforeEach, describe, expect, it, vi } from "vitest";

const loadPart = vi.fn();
vi.mock("./api", () => ({ loadPartFromApi: (part: string) => loadPart(part) }));

beforeEach(() => {
    loadPart.mockReset();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(window, "fetch").mockImplementation(async () => new Response('{"file":true}'));
});

describe("fetchFromApi", () => {
    it.each([
        ["lessons/module-02.json", "lessons/2", { id: "2", children: [] }],
        ["quizzes/module-13.json", "quizzes/13", { moduleId: "13", quizzes: [] }],
        ["interview/module-01.json", "interview/1", { moduleId: "1", questions: [] }],
        ["types.json", "types", { A: "a" }],
    ])("asks for %s as %s", async (file, part, answer) => {
        loadPart.mockResolvedValue(answer);

        await expect(fetchFromApi(file)).resolves.toEqual(answer);
        expect(loadPart).toHaveBeenCalledWith(part);
        expect(window.fetch).not.toHaveBeenCalled();
    });

    it.each([null, [], "text", { id: "3", children: [] }, { id: "2" }])(
        "takes the file, and marks it, when the answer is %j",
        async (answer) => {
            loadPart.mockResolvedValue(answer);

            await expect(fetchFromApi("lessons/module-02.json")).resolves.toEqual({ file: true, fromFiles: true });
        },
    );

    it("takes the file when the API fails, unmarked for what isn't a module's part", async () => {
        loadPart.mockRejectedValue(new Error("down"));

        await expect(fetchFromApi("types.json")).resolves.toEqual({ file: true });
    });
});
