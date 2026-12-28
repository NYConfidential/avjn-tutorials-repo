import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const showNotice = vi.fn();
vi.mock("../../app/updateCheck", () => ({ showNotice: (row: unknown) => showNotice(row) }));
vi.mock("./BugRow", () => ({ BugRow: () => null }));

let status: typeof import("./testStatus");
/** Whether the bar shows the row now. */
const barShown = () => showNotice.mock.lastCall?.[0] !== null;

const runs = (...workflow_runs: { id: number; conclusion: string }[]) =>
    vi.spyOn(window, "fetch").mockResolvedValue(new Response(JSON.stringify({ workflow_runs })));

beforeEach(async () => {
    showNotice.mockClear();
    vi.resetModules();
    status = await import("./testStatus");
});

afterEach(() => vi.unstubAllGlobals());

describe("the failed tests' bar", () => {
    it("shows for a failed run and goes for a later one that passed", () => {
        status.noteTestRun(2, true);
        expect(barShown()).toBe(true);

        status.noteTestRun(1, false);
        expect(barShown()).toBe(true);

        status.noteTestRun(3, false);
        expect(barShown()).toBe(false);
    });

    it("stays closed once answered, until another run fails", async () => {
        status.noteTestRun(2, true);
        status.answerBug();
        expect(barShown()).toBe(false);

        vi.resetModules();
        const reloaded = await import("./testStatus");
        reloaded.noteTestRun(2, true);
        expect(barShown()).toBe(false);
        reloaded.noteTestRun(4, true);
        expect(barShown()).toBe(true);
    });

    it("copies the approval, opens the chat and says to paste until closed", () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal("navigator", { clipboard: { writeText } });
        const open = vi.spyOn(window, "open").mockReturnValue(null);
        const listener = vi.fn();
        status.subscribeToTests(listener);
        status.noteTestRun(2, true);

        status.approveFix();

        expect(writeText).toHaveBeenCalledWith(status.APPROVE_TEXT);
        expect(open).toHaveBeenCalledOnce();
        expect(status.approvalCopied()).toBe(true);
        expect(barShown()).toBe(true);
        expect(listener).toHaveBeenCalled();

        status.closeCopied();
        expect(barShown()).toBe(false);
    });

    it("takes the newest finished run from GitHub, skipping cancelled ones", async () => {
        runs({ id: 9, conclusion: "cancelled" }, { id: 8, conclusion: "failure" });

        await status.checkTestRuns();

        expect(barShown()).toBe(true);
    });

    it("says nothing when GitHub can't be reached", async () => {
        vi.spyOn(window, "fetch").mockRejectedValue(new Error("offline"));
        await status.checkTestRuns();
        vi.spyOn(window, "fetch").mockResolvedValue(new Response("", { status: 403 }));
        await status.checkTestRuns();

        expect(showNotice).not.toHaveBeenCalled();
    });
});
