import { readStored, store } from "./storage";
import { describe, expect, it, vi } from "vitest";

describe("storage", () => {
    it("keeps a value for good, or for this visit", () => {
        store("a", "1");
        store("b", "2", true);

        expect([readStored("a"), readStored("b", true), readStored("b")]).toEqual(["1", "2", null]);
    });

    it("goes on without storage", () => {
        const refuse = () => {
            throw new Error("off");
        };

        vi.spyOn(Storage.prototype, "getItem").mockImplementation(refuse);
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(refuse);

        expect(() => store("a", "1")).not.toThrow();
        expect(readStored("a")).toBeNull();
    });
});
