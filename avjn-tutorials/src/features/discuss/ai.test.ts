import { aiUrl, readAi, storeAi } from "./ai";
import { afterEach, describe, expect, it } from "vitest";

const built = { url: "https://claude.ai/new?q=a%20%26%20b", full: "a & b", shortened: false };

afterEach(() => localStorage.clear());

describe("the Discuss menu's AI", () => {
    it("is Claude until another is picked, which is then remembered", () => {
        expect(readAi().id).toBe("claude");
        storeAi("gemini");
        expect(readAi().id).toBe("gemini");
    });

    it("gets the prompt in its own link, where it takes one", () => {
        expect(aiUrl("claude", built)).toBe(built.url);
        expect(aiUrl("chatgpt", built)).toBe("https://chatgpt.com/?prompt=a%20%26%20b");
        expect(aiUrl("gemini", built)).toBe("https://gemini.google.com/app");
    });
});
