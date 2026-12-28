import { levelLabel, levelPath, levelPathTitle } from "./levelLabels";
import { describe, expect, it } from "vitest";

describe("level labels", () => {
    it.each([
        ["13", "M13"],
        ["13.5", "L5"],
        ["13.5.2", "T2"],
        ["13.5.2.3", "S3"],
        ["13.5.2.3.1", "s3.1"],
        ["13.quizzes", "Q"],
        ["2.1.1.interview", "IQ"],
    ])("labels %s as %s", (id, label) => {
        expect(levelLabel(id)).toBe(label);
    });

    it("spells out the whole path", () => {
        expect(levelPath("13.5.2.1.1")).toBe("M13.L5.T2.S1.s1");
        expect(levelPath("2.1.1.quizzes")).toBe("M2.L1.T1.Q");
        expect(levelPathTitle("13.5.2")).toBe("Module 13 › Lesson 5 › Topic 2");
        expect(levelPathTitle("13.interview")).toBe("Module 13 › Interview Questions");
    });
});

describe("practices", () => {
    it("number on from the subsections with a p", () => {
        expect(levelLabel("13.2.2.1.p3")).toBe("p1.3");
        expect(levelPath("13.2.2.1.p3")).toBe("M13.L2.T2.S1.p3");
        expect(levelPathTitle("13.2.2.1.p3")).toBe("Module 13 › Lesson 2 › Topic 2 › Section 1 › In practice 3");
    });
});
