import { useAppDispatch } from "../../app/hooks";
import { isStacked } from "../../app/screen";
import { menuLeft, nodeSelected } from "../curriculum/curriculumSlice";
import { leaveMenuStep } from "../navigation/history";

/** Opens the bookmarked place, from the drop-down's Open or the line under the header's buttons. */
export function useOpenBookmark() {
    const dispatch = useAppDispatch();

    return (id: string) => {
        leaveMenuStep(id);
        dispatch(nodeSelected(id));

        // On phones the menu would stay in front of the lesson.
        if (isStacked()) {
            dispatch(menuLeft());
        }
    };
}
