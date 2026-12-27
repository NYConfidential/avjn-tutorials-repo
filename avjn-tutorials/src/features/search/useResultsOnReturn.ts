import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { STACKED_QUERY } from "../layout/useSidebarWidth";
import { searchOpened } from "./searchSlice";
import { useEffect } from "react";

/** Back on a phone, or the menu button, returns from an opened result to the menu with its search still filled in. */
export function useResultsOnReturn(sidebarOpen: boolean) {
    const dispatch = useAppDispatch();
    const onResult = useAppSelector((state) => state.search.open && state.search.scope === "page" && state.search.fromMenu);

    useEffect(() => {
        if (sidebarOpen && onResult && window.matchMedia(STACKED_QUERY).matches) {
            dispatch(searchOpened("all"));
        }
        // Only the menu coming back counts, not the tap on a result while it is still open.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sidebarOpen]);
}
