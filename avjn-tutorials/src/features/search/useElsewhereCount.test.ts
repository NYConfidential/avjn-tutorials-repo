import { newStore, renderStoreHook } from "../../test/hooks";
import { assessmentSelected, nodeSelected } from "../curriculum/curriculumSlice";
import type { Hit } from "./findHits";
import { searchOpened } from "./searchSlice";
import { useElsewhereCount } from "./useElsewhereCount";
import { describe, expect, it } from "vitest";

const hit = (id: string, count: number) => ({ id, count, named: 0 }) as Hit;
const hits = [hit("1.1.1", 1), hit("1.1.1.2", 2), hit("1.1.1.quizzes", 4), hit("1.1.2", 8), hit("1.quizzes", 16)];

function elsewhere(action: Parameters<ReturnType<typeof newStore>["dispatch"]>[0]) {
    const store = newStore();
    store.dispatch(action);
    store.dispatch(searchOpened("page"));
    renderStoreHook(() => useElsewhereCount(hits), undefined, store);
    return store.getState().search.elsewhere;
}

describe("useElsewhereCount", () => {
    it("counts what isn't on a topic's page, which holds its sections but not its quiz", () => {
        expect(elsewhere(nodeSelected("1.1.1"))).toBe(28);
    });

    it("counts everything but the module's page that is open", () => {
        expect(elsewhere(assessmentSelected({ moduleId: "1", kind: "quizzes" }))).toBe(15);
    });
});
