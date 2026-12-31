import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { boxShown } from "../progress/progressSlice";
import { useFoundOnPage } from "../search/useFoundOnPage";
import { useState } from "react";

/** A box that can be shown or hidden: an example or an exercise. */
export interface ShowBox {
    /** What the reader's choice is saved under. */
    id: string;
    kind: "example" | "exercise";
}

/**
 * Whether a box is shown: as the reader last ticked it, or else as Options > Application says. A box that a link in the
 * address bar points at, or that holds a match of the page search, opens shown.
 */
export function useShowBox(box: ShowBox | undefined, anchorId: string | undefined, text: string, visit?: number) {
    const dispatch = useAppDispatch();
    const settings = useAppSelector((state) => state.fontSettings.current);
    const choice = useAppSelector((state) => (box ? state.progress.showChoices[box.id] : undefined));

    const [linked, setLinked] = useState(
        () => visit !== undefined || (anchorId !== undefined && window.location.hash === `#/${anchorId}`),
    );

    const [seenVisit, setSeenVisit] = useState(visit);

    // A page search opens the boxes that hold a match; the reader can still hide them.
    const found = useFoundOnPage(box ? text : "", "code");
    const [seenFound, setSeenFound] = useState("");

    if (visit !== seenVisit || found !== seenFound) {
        setSeenVisit(visit);
        setSeenFound(found);
        setLinked(visit !== undefined || found !== "");
    }

    const showAll = box?.kind === "exercise" ? settings.showExercises : settings.showExamples;
    const revision = box?.kind === "exercise" ? settings.exercisesRevision : settings.examplesRevision;
    const shown = !box || linked || (choice?.revision === revision ? choice.show : showAll);

    function setShown(show: boolean) {
        setLinked(false);
        if (box) {
            dispatch(boxShown({ id: box.id, show, revision }));
        }
    }

    return [shown, setShown] as const;
}
