import { CONTENT, loadedStore, renderApp, stubLayout, subsection } from "../../test/content";
import { ListenButton } from "./ListenButton";
import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/** Stands for the device's voice. */
const said = vi.hoisted(() => {
    const list: { text: string; onend?: () => void }[] = [];

    class Utterance {
        lang = "";
        rate = 1;
        text: string;
        constructor(text: string) {
            this.text = text;
        }
    }

    Object.assign(window, {
        SpeechSynthesisUtterance: Utterance,
        speechSynthesis: { speak: (u: Utterance) => list.push(u), cancel: () => {}, getVoices: () => [] },
    });
    return list;
});

beforeEach(() => {
    stubLayout();
    said.length = 0;
});

describe("ListenButton", () => {
    it("plays, pauses, resumes and stops", () => {
        renderApp(<ListenButton node={subsection("1.1.1.1.1")} />);
        const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
        press("Listen to s1.1");
        expect(said.length).toBe(1);
        press("Pause listening to s1.1");
        press("Resume listening to s1.1");
        expect(said.length).toBe(2);
        press("Stop listening to s1.1");
        expect(screen.getByRole("button", { name: "Listen to s1.1" })).toBeInTheDocument();
    });

    it("goes on down the topic's page and stops after the last", () => {
        const store = loadedStore(undefined, CONTENT);
        renderApp(
            <>
                <div id="1.1.1.1.2" />
                <ListenButton node={subsection("1.1.1.1.1")} />
            </>,
            store,
        );
        fireEvent.click(screen.getByRole("button", { name: "Listen to s1.1" }));

        // Each sentence ends in turn; the next subsection is marked in the menu as it is reached.
        for (let i = 0; i < 40 && said.at(-1); i++) {
            const before = said.length;
            act(() => said.at(-1)!.onend?.());
            if (said.length === before) {
                break;
            }
        }

        expect(store.getState().curriculum.activeNodeId).toBe("1.1.1.2.1");
        expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
        expect(screen.getByRole("button", { name: "Listen to s1.1" })).toBeInTheDocument();
    });
});
