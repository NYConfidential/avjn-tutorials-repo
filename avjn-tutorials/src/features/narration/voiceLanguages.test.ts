import { ALL_LANGUAGES, loadVoiceLanguage, saveVoiceLanguage, shownLanguage, voiceLanguages } from "./voiceLanguages";
import { describe, expect, it } from "vitest";

const voices = (...langs: string[]) => langs.map((lang) => ({ lang }) as SpeechSynthesisVoice);

describe("voice languages", () => {
    it("lists each language once, by name", () => {
        expect(voiceLanguages(voices("fr-FR", "en-GB", "en_US"))).toEqual([
            { code: "en", name: "English" },
            { code: "fr", name: "French" },
        ]);
    });

    it("shows the one picked while the device has it, else English, else all", () => {
        expect(shownLanguage("fr", voices("fr-FR", "en-GB"))).toBe("fr");
        expect(shownLanguage("de", voices("fr-FR", "en-GB"))).toBe("en");
        expect(shownLanguage("de", voices("fr-FR"))).toBe(ALL_LANGUAGES);
        expect(shownLanguage(ALL_LANGUAGES, voices("fr-FR"))).toBe(ALL_LANGUAGES);
    });

    it("is English until the reader picks another", () => {
        expect(loadVoiceLanguage()).toBe("en");
        saveVoiceLanguage("fr");
        expect(loadVoiceLanguage()).toBe("fr");
    });
});
