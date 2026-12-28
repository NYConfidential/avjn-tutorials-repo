import { renderStoreHook } from "../../test/hooks";
import type { CodeExample } from "../../types/lesson";
import { useShownCode } from "./useShownCode";
import { describe, expect, it } from "vitest";

const shown = (language: string) =>
    renderStoreHook(() => useShownCode({ title: "t", code: "x;", language } as CodeExample)).result.current;

describe("useShownCode", () => {
    it("gives C# a width line at the chosen width", () => {
        expect(shown("csharp")).toMatchObject({ width: 80, guide: 80, example: { code: "x;" } });
        expect(shown("").guide).toBe(80);
    });

    it("gives other languages none", () => {
        expect(shown("bash").guide).toBeNull();
    });
});
