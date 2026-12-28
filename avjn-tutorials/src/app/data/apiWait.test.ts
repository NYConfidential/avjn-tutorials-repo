import { FACTORY_API_WAIT } from "../../features/settings/fontSettingsSlice";
import { askApiAgain, askingToWait, keepWaiting, startWaiting, useStaticFiles, usingStatic } from "./apiWait";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../components/addApiWaitPrompt", () => ({ addApiWaitPrompt: vi.fn() }));

const WAIT_MS = FACTORY_API_WAIT * 1000;

describe("apiWait", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => {
        vi.useRealTimers();
        askApiAgain();
    });

    it("asks once the wait has passed, and again after Keep waiting", () => {
        const giveUp = vi.fn();
        const done = startWaiting(giveUp);

        vi.advanceTimersByTime(WAIT_MS - 1);
        expect(askingToWait()).toBe(false);
        vi.advanceTimersByTime(1);
        expect(askingToWait()).toBe(true);

        keepWaiting();
        expect(askingToWait()).toBe(false);
        vi.advanceTimersByTime(WAIT_MS);
        expect(askingToWait()).toBe(true);
        expect(giveUp).not.toHaveBeenCalled();

        done(true);
        expect(askingToWait()).toBe(false);
    });

    it("gives the other calls the whole wait again when one is answered", () => {
        const first = startWaiting(vi.fn());
        const second = startWaiting(vi.fn());
        vi.advanceTimersByTime(WAIT_MS);

        first(true);

        expect(askingToWait()).toBe(false);
        vi.advanceTimersByTime(WAIT_MS);
        expect(askingToWait()).toBe(true);
        second(false);
        expect(askingToWait()).toBe(false);
    });

    it("gives up every call on Use static, and stays on the files", () => {
        const giveUp = vi.fn();
        const done = startWaiting(giveUp);
        vi.advanceTimersByTime(WAIT_MS);

        useStaticFiles();
        done(false);

        expect(giveUp).toHaveBeenCalledOnce();
        expect(usingStatic()).toBe(true);
        expect(askingToWait()).toBe(false);
    });
});
