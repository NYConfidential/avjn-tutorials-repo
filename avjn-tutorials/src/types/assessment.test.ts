import { assessmentKindOf, assessmentNodeId } from "./assessment";
import { describe, expect, it } from "vitest";

describe("assessment ids", () => {
    it("name a module's or topic's page, and are read back", () => {
        expect(assessmentNodeId("2.1.1", "quizzes")).toBe("2.1.1.quizzes");
        expect(assessmentKindOf("13.interview")).toBe("interview");
        expect(assessmentKindOf("13.5")).toBeNull();
    });
});
