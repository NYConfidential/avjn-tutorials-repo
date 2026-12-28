import { useAppSelector } from "../../app/hooks";
import { useEffect, useLayoutEffect } from "react";

/** The menu's own ‹ and ›, and Elsewhere, which lands on the menu's first match. */
const STEPPERS = ".app-sidebar .searchbox-step, .searchbox-action";

/** Says on the menu's tree whether the current match's border is off. */
function rest(rested: boolean) {
    document.querySelector('.app-sidebar [role="tree"]')?.toggleAttribute("data-rested", rested);
}

/**
 * Keeps the border on the menu's current match until the reader does something else: a tap or a click anywhere, or a
 * key in the menu. Scrolling doesn't count. A step or a changed search brings the border back.
 */
export function useCurrentBorder() {
    const query = useAppSelector((state) => state.search.query);
    const options = useAppSelector((state) => state.search.options);

    useLayoutEffect(() => rest(false), [query, options]);

    useEffect(() => {
        const away = () => {
            // With no match to leave, there is nothing to rest.
            if (document.querySelector(".app-sidebar .tree-row.hit-current")) {
                rest(true);
            }
        };

        // Caught before the tap does its own work, which goes ahead as usual.
        const clicked = (event: MouseEvent) => {
            if ((event.target as Element).closest(STEPPERS)) {
                rest(false);
            } else {
                away();
            }
        };

        const pressed = (event: KeyboardEvent) => {
            const target = event.target as Element;

            if (event.key === "Enter" && target.closest(".app-sidebar .searchbox-card input")) {
                rest(false);
            } else if (event.key !== "Tab" && event.key !== "Shift" && target.closest('.app-sidebar [role="tree"]')) {
                away();
            }
        };

        document.addEventListener("click", clicked, true);
        document.addEventListener("keydown", pressed, true);

        return () => {
            document.removeEventListener("click", clicked, true);
            document.removeEventListener("keydown", pressed, true);
        };
    }, []);
}
