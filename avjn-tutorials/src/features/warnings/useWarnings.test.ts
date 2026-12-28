import { useWarnings } from "./useWarnings";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const check = { askApi: vi.fn(), keptAnswer: vi.fn(), stillGood: vi.fn() };
vi.mock("./checkSync", () => ({
    askApi: () => check.askApi(),
    keptAnswer: () => check.keptAnswer(),
    stillGood: () => check.stillGood(),
    onAnswer: () => () => {},
}));

beforeEach(() => {
    check.askApi.mockReset();
    check.keptAnswer.mockReset().mockReturnValue(null);
    check.stillGood.mockReset().mockReturnValue(false);
});

describe("useWarnings", () => {
    it("warns once the API says which tutorials are behind, with the command that puts it right", async () => {
        check.askApi.mockResolvedValue({ behind: ["react"] });

        const { result } = renderHook(() => useWarnings());
        expect(result.current.warnings).toEqual([]);

        await waitFor(() => expect(result.current.warnings).toHaveLength(1));
        expect(result.current.warnings[0]).toMatchObject({ id: "out-of-sync", tutorials: ["react"] });
        expect(result.current.warnings[0].command).toContain("database/sync/Sync.cs");
    });

    it("doesn't ask while a clean answer still holds", () => {
        check.keptAnswer.mockReturnValue({ behind: [] });
        check.stillGood.mockReturnValue(true);

        expect(renderHook(() => useWarnings()).result.current.warnings).toEqual([]);
        expect(check.askApi).not.toHaveBeenCalled();
    });

    it("keeps the last warning when the API can't be asked", async () => {
        check.keptAnswer.mockReturnValue({ behind: ["claude"] });
        check.askApi.mockRejectedValue(new Error("down"));
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

        const { result } = renderHook(() => useWarnings());

        await waitFor(() => expect(warn).toHaveBeenCalled());
        expect(result.current.warnings).toHaveLength(1);
    });
});
