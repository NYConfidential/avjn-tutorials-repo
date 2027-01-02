/**
 * The AIs the Discuss menu can open, and the last one picked. The prompts are built as claude.ai links; for another AI
 * the same prompt goes into that AI's own link.
 */

import { readStored, store } from "../../app/storage";
import type { BuiltPrompt } from "./prompts";

export type DiscussAi = "claude" | "chatgpt" | "gemini";

export interface DiscussAiOption {
    id: DiscussAi;
    name: string;
    /** Whether its link can fill the message box. Without that the reader pastes the prompt from the clipboard. */
    prefills: boolean;
}

export const DISCUSS_AIS: DiscussAiOption[] = [
    { id: "claude", name: "Claude", prefills: true },
    { id: "chatgpt", name: "ChatGPT", prefills: true },
    { id: "gemini", name: "Gemini", prefills: false },
];

const AI_KEY = "csharp-tutorial:discuss-ai:v1";

export function readAi(): DiscussAiOption {
    const stored = readStored(AI_KEY);
    return DISCUSS_AIS.find((ai) => ai.id === stored) ?? DISCUSS_AIS[0];
}

export function storeAi(ai: DiscussAi): void {
    store(AI_KEY, ai);
}

/**
 * ChatGPT's "prompt" parameter fills the box and leaves Send to the reader; its "q" parameter sends at once. Neither is
 * documented by OpenAI. Gemini has no such parameter at all.
 */
export function aiUrl(ai: DiscussAi, prompt: BuiltPrompt): string {
    if (ai === "gemini") {
        return "https://gemini.google.com/app";
    }

    if (ai === "chatgpt") {
        const text = new URL(prompt.url).searchParams.get("q") ?? "";
        return `https://chatgpt.com/?prompt=${encodeURIComponent(text)}`;
    }

    return prompt.url;
}
