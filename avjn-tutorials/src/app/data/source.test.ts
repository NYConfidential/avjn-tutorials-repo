import { apiChosen, chooseSource } from "./source";
import { describe, expect, it } from "vitest";

describe("the content's source", () => {
    it("is the API until the reader chooses", () => {
        expect(apiChosen()).toBe(true);
    });

    it("keeps the reader's choice and shows static in the address", () => {
        chooseSource(false);
        expect(window.location.search).toBe("?source=static");
        expect(apiChosen()).toBe(false);

        chooseSource(true);
        expect(window.location.search).toBe("");
        expect(apiChosen()).toBe(true);
    });

    it("lets the address win, and keeps what it says", () => {
        window.history.replaceState(null, "", "/?source=static");
        expect(apiChosen()).toBe(false);

        window.history.replaceState(null, "", "/");
        expect(apiChosen()).toBe(false);
    });
});
