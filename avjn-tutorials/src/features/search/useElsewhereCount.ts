import { useAppDispatch, useAppSelector } from "../../app/hooks";
import type { Hit } from "./findHits";
import { elsewhereCounted } from "./searchSlice";
import { useEffect } from "react";

/** Counts the matches outside the open page, for the page search's "Elsewhere" button. */
export function useElsewhereCount(hits: Hit[]) {
    const dispatch = useAppDispatch();
    const page = useAppSelector((state) => state.curriculum.selectedPageId);
    const assessment = useAppSelector((state) => state.curriculum.selectedAssessment);
    const searchingPage = useAppSelector((state) => state.search.open && state.search.scope === "page");

    useEffect(() => {
        if (!searchingPage) {
            return;
        }

        const here = assessment ? `${assessment.moduleId}.${assessment.kind}` : page;
        // A topic's page holds its sections and subsections; a module's or lesson's page holds only itself.
        const topic = here?.split(".").length === 3;

        const onPage = (id: string) => id === here || (topic && id.startsWith(`${here}.`) && !/\.(quizzes|interview)$/.test(id));

        const count = hits.reduce((sum, hit) => (onPage(hit.id) ? sum : sum + hit.count + hit.named), 0);
        dispatch(elsewhereCounted(count));
    }, [dispatch, hits, page, assessment, searchingPage]);
}
