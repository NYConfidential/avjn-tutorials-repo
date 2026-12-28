import { FACTORY_API_WAIT, readChoices } from "./fontSettingsSlice";
import { describe, expect, it } from "vitest";

describe("narration and the API wait", () => {
    it("starts with narration off and a 60 second wait", () => {
        expect(readChoices()).toMatchObject({ narration: false, apiWait: 60 });
    });

    it("moves a saved old default up, and keeps a chosen wait", () => {
        expect(readChoices({ apiWait: 30 }).apiWait).toBe(FACTORY_API_WAIT);
        expect(readChoices({ apiWait: 45 }).apiWait).toBe(45);
        expect(readChoices({ apiWait: 30, narration: false }).apiWait).toBe(30);
    });
});
