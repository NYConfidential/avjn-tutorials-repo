import { badgePath, parseRefs } from "./parseRefs";
import { describe, expect, it } from "vitest";

describe("parseRefs", () => {
    it("turns badge paths into references with their ids", () => {
        expect(parseRefs("See M22 and M2.L1.T3.S1.s2.")).toEqual([
            "See ",
            { id: "22", text: "M22" },
            " and ",
            { id: "2.1.3.1.2", text: "M2.L1.T3.S1.s2" },
            ".",
        ]);
    });

    it.each(["HTTP2 is new", "the M1x chip", "a.M3 field", "M three"])("leaves %j as it is", (text) => {
        expect(parseRefs(text)).toEqual([text]);
    });

    it("writes an id back as its badge path", () => {
        expect(badgePath("22.3.1")).toBe("M22.L3.T1");
    });
});
