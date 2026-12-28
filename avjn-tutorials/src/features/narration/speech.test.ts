import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Stands for the device's voice: keeps what it was given to say. */
class Utterance {
    lang = "";
    rate = 1;
    voice: unknown;
    onboundary?: (event: { name: string; charIndex: number }) => void;
    onend?: () => void;
    onerror?: () => void;
    text: string;
    constructor(text: string) {
        this.text = text;
    }
}

let said: Utterance[] = [];
const voice = { voiceURI: "v1", lang: "en-GB" };

const synth = {
    speak: (utterance: Utterance) => said.push(utterance),
    cancel: vi.fn(),
    getVoices: () => [voice, voice],
};

let speech: typeof import("./speech");
const last = () => said.at(-1)!;
const reading = { id: "a", chunks: ["One two.", "Three."] };

beforeEach(async () => {
    said = [];
    vi.resetModules();
    vi.stubGlobal("speechSynthesis", synth);
    vi.stubGlobal("SpeechSynthesisUtterance", Utterance);
    speech = await import("./speech");
});

afterEach(() => vi.unstubAllGlobals());

describe("reading aloud", () => {
    it("says one sentence at a time, then goes on to what comes next", () => {
        speech.speak(reading, (id) => (id === "a" ? { id: "b", chunks: ["Four."] } : null));
        expect(speech.statusOf("a")).toBe("playing");

        last().onend!();
        expect(last().text).toBe("Three.");
        last().onend!();
        expect(last().text).toBe("Four.");
        expect(speech.statusOf("b")).toBe("playing");
        last().onend!();
        expect(speech.statusOf("b")).toBe("idle");
    });

    it("takes a new speed and voice from the next sentence", () => {
        speech.speak(reading, () => null);
        speech.setSpeechRate(1.2);
        speech.setSpeechVoice("v1");
        last().onend!();

        expect(said.map((u) => [u.rate, u.lang])).toEqual([
            [1, "en-US"],
            [1.2, "en-GB"],
        ]);
    });

    it("resumes a paused sentence from the last word begun, ignoring the cancelled one's end", () => {
        speech.speak(reading, () => null);
        const first = last();
        first.onboundary!({ name: "word", charIndex: 4 });

        speech.pauseSpeaking();
        first.onend!();
        expect(speech.statusOf("a")).toBe("paused");
        expect(said).toHaveLength(1);

        speech.resumeSpeaking();
        expect(last().text).toBe("two.");
    });

    it("stops on an error, or when asked to stop what it is reading", () => {
        speech.speak(reading, () => null);
        last().onerror!();
        expect(speech.statusOf("a")).toBe("idle");

        speech.speak(reading, () => null);
        speech.stopIfSpeaking("other");
        expect(speech.statusOf("a")).toBe("playing");
        speech.stopIfSpeaking("a");
        expect(speech.statusOf("a")).toBe("idle");
    });

    it("stops when the page is left, and tells its buttons", () => {
        const listener = vi.fn();
        speech.subscribe(listener);
        speech.speak(reading, () => null);

        window.dispatchEvent(new Event("popstate"));

        expect(speech.statusOf("a")).toBe("idle");
        expect(listener).toHaveBeenCalledTimes(2);
    });

    it("lists each voice once", () => {
        expect(speech.getVoiceList()).toEqual([voice]);
        expect(speech.getVoiceList()).toBe(speech.getVoiceList());
        expect(speech.refreshVoices()).toBe(1);
    });
});
