import { appStore, renderApp } from "../../test/content";
import { SpeechRateField, SpeechVoiceField } from "./SpeechFields";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const speech = vi.hoisted(() => {
    const said: string[] = [];

    const voices = [
        { voiceURI: "en", name: "Ann", lang: "en-GB" },
        { voiceURI: "de", name: "Hans", lang: "de-DE" },
    ];

    Object.assign(window, {
        SpeechSynthesisUtterance: class {
            text: string;
            constructor(text: string) {
                this.text = text;
            }
        },
        speechSynthesis: {
            speak: (u: { text: string }) => said.push(u.text),
            cancel: () => {},
            getVoices: () => voices,
        },
    });

    return { said };
});

const settings = (store: ReturnType<typeof appStore>) => store.getState().fontSettings.current;

describe("SpeechRateField", () => {
    it("reads faster or slower, marking a speed of the reader's own", () => {
        const { store } = renderApp(<SpeechRateField />, appStore());
        const usual = settings(store).speechRate;
        fireEvent.click(screen.getByRole("button", { name: "Faster narration" }));
        expect(settings(store).speechRate).toBeGreaterThan(usual);
        expect(screen.getByText("Custom")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Slower narration" }));
        expect(settings(store).speechRate).toBeCloseTo(usual);
    });
});

describe("SpeechVoiceField", () => {
    it("lists the voices of the language picked, keeping the one in use", () => {
        const { store } = renderApp(<SpeechVoiceField />, appStore());
        const language = screen.getByRole("combobox", { name: "Voice language" });
        const voice = screen.getByRole("combobox", { name: "Voice" }) as HTMLSelectElement;
        fireEvent.change(language, { target: { value: "" + [...(language as HTMLSelectElement).options][0].value } });
        expect(voice.options).toHaveLength(3);
        fireEvent.change(voice, { target: { value: "de" } });
        expect(settings(store).speechVoice).toBe("de");
        const english = [...(language as HTMLSelectElement).options].find((o) => o.textContent === "English")!;
        fireEvent.change(language, { target: { value: english.value } });
        expect([...voice.options].map((o) => o.value)).toEqual(["", "en", "de"]);
    });

    it("plays and stops a sample, and asks the browser for its voices again", () => {
        renderApp(<SpeechVoiceField />, appStore());
        fireEvent.click(screen.getByRole("button", { name: "Play sample" }));
        expect(speech.said.at(-1)).toContain("read aloud");
        fireEvent.click(screen.getByRole("button", { name: "Stop sample" }));
        expect(screen.getByRole("button", { name: "Play sample" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Refresh voices" }));
        expect(screen.getByRole("status")).toHaveTextContent("The browser reports 2 voices.");
        fireEvent.click(screen.getByRole("button", { name: "Hide message" }));
        expect(screen.getByRole("status")).toBeEmptyDOMElement();
    });
});
