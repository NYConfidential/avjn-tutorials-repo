import type { SyncAnswer } from "./checkSync";
import { beforeEach, describe, expect, it, vi } from "vitest";

const listed = vi.fn();
vi.mock("../../app/data/api", () => ({ loadTutorialListPatiently: () => listed() }));

let sync: typeof import("./checkSync");

beforeEach(async () => {
    listed.mockReset();
    vi.resetModules();
    sync = await import("./checkSync");
});

/** The files' hashes in tests are a, b and c (vitest.config.ts). */
const tutorials = (csharp?: string, claude?: string, react?: string) => [
    { id: "csharp", contentHash: csharp },
    { id: "claude", contentHash: claude },
    { id: "react", contentHash: react },
];

describe("the out-of-sync check", () => {
    it("names the tutorials whose database copy differs, with what the database holds", async () => {
        const [csharp, claude] = tutorials("a", "old");
        listed.mockResolvedValue([csharp, { ...claude, contentFiles: { f: "0" } }]);

        const answer = await sync.askApi();

        expect(answer.behind).toEqual(["claude", "react"]);
        expect(answer.database).toEqual({ claude: { f: "0" }, react: "no-tutorial" });
        expect(sync.keptAnswer()).toEqual(answer);
    });

    it("can't tell from an API that sends no fingerprints", async () => {
        listed.mockResolvedValue(tutorials());

        expect((await sync.askApi()).behind).toEqual([]);
    });

    it("asks once for all the signs on the page", async () => {
        listed.mockResolvedValue(tutorials("a", "b", "c"));

        await Promise.all([sync.askApi(), sync.askApi()]);

        expect(listed).toHaveBeenCalledOnce();
    });

    it("trusts a clean answer for a day, and a warning not at all", () => {
        const clean = { at: Date.now(), behind: [] } as unknown as SyncAnswer;

        expect(sync.stillGood(clean)).toBe(true);
        expect(sync.stillGood({ ...clean, behind: ["react"] })).toBe(false);
        expect(sync.stillGood({ ...clean, at: Date.now() - 25 * 60 * 60 * 1000 })).toBe(false);
        expect(sync.stillGood(null)).toBe(false);
    });

    it("drops an answer about other files, or a broken one", () => {
        localStorage.setItem("tutorial:sync-check:2", JSON.stringify({ files: "other", behind: [] }));
        expect(sync.keptAnswer()).toBeNull();

        localStorage.setItem("tutorial:sync-check:2", "{");
        expect(sync.keptAnswer()).toBeNull();
    });
});
