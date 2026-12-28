import { useAppSelector } from "../../app/hooks";
import { useEffect, useLayoutEffect, useRef } from "react";

/** How much bigger the current match stands. */
const SCALE = 1.3;
/** How far the magnified row may lie over the one below it. */
const EDGE = 10;

/**
 * Magnifies a row where it stands, over the whole width of the menu and never past its edges. The row is first given the
 * width that fills the menu once magnified, so a deep row's title gets more room than it had and a top row's wraps
 * sooner. Its top stays where it was, and it lies over only the edge of the row below: a row that grows by more than
 * that moves the rows under it down.
 */
function enlarge(row: HTMLElement, tree: HTMLElement) {
    const height = row.offsetHeight;

    // Not laid out, as in a hidden menu.
    if (!height || !tree.clientWidth) {
        return;
    }

    // With a mouse the row's width would otherwise leave its padding out.
    row.style.boxSizing = "border-box";
    row.style.width = `${Math.floor(tree.clientWidth / SCALE)}px`;
    const slot = Math.max(height, row.offsetHeight * SCALE - EDGE);
    row.style.marginBottom = `${slot - row.offsetHeight}px`;

    // Screen pixels to the menu's own, which differ when the app is zoomed.
    const treeBox = tree.getBoundingClientRect();
    const zoom = treeBox.width / tree.offsetWidth || 1;
    const left = (row.getBoundingClientRect().left - treeBox.left) / zoom;

    row.style.transform = `translateX(${-left}px) scale(${SCALE})`;
    row.setAttribute("data-enlarged", "");
}

function shrink(row: HTMLElement) {
    row.style.boxSizing = "";
    row.style.width = "";
    row.style.marginBottom = "";
    row.style.transform = "";
    row.removeAttribute("data-enlarged");
}

/** The menu's own ‹ and ›, and Elsewhere, which lands on the menu's first match. */
const STEPPERS = ".app-sidebar .searchbox-step, .searchbox-action";

/**
 * Keeps the menu's current match magnified, through opening rows and changes of size, until the reader does something
 * else: a tap or a click anywhere, or a key in the menu. Scrolling doesn't count. A step or a changed search magnifies
 * again.
 */
export function useEnlargeCurrent() {
    const enlarged = useRef<HTMLElement | null>(null);
    const rested = useRef(false);
    const query = useAppSelector((state) => state.search.query);
    const options = useAppSelector((state) => state.search.options);

    const update = useRef(() => {
        const row = document.querySelector<HTMLElement>(".app-sidebar .tree-row.hit-current");
        const tree = row?.closest<HTMLElement>('[role="tree"]');
        const held = enlarged.current?.closest<HTMLElement>('[role="tree"]') ?? tree;

        // The list keeps its height in between, so that a menu scrolled to its end stays there.
        if (held) {
            held.style.minHeight = `${held.offsetHeight}px`;
        }

        if (enlarged.current) {
            shrink(enlarged.current);
        }

        enlarged.current = row;
        // A search that was closed starts afresh.
        rested.current &&= row !== null;
        row?.toggleAttribute("data-rested", rested.current);

        if (row && tree && !rested.current) {
            enlarge(row, tree);
        }

        if (held) {
            held.style.minHeight = "";
        }
    });

    useLayoutEffect(() => {
        rested.current = false;
    }, [query, options]);

    // Before the menu scrolls to a new match, so that it brings the magnified row into view whole.
    useLayoutEffect(() => update.current());

    useEffect(() => {
        const sidebar = document.querySelector(".app-sidebar");
        const tree = sidebar?.querySelector('[role="tree"]');

        if (!sidebar || !tree) {
            return;
        }

        // Rows also come and go, and change size, without this component rendering.
        const resized = new ResizeObserver(() => update.current());
        resized.observe(tree);
        const changed = new MutationObserver(() => update.current());
        changed.observe(tree, { subtree: true, childList: true, attributeFilter: ["class"] });

        return () => {
            resized.disconnect();
            changed.disconnect();

            if (enlarged.current) {
                shrink(enlarged.current);
            }
        };
    }, []);

    useEffect(() => {
        const rest = () => {
            if (enlarged.current?.hasAttribute("data-enlarged")) {
                rested.current = true;
                update.current();
            }
        };

        // Caught before the tap does its own work, which goes ahead as usual.
        const clicked = (event: MouseEvent) => {
            if ((event.target as Element).closest(STEPPERS)) {
                rested.current = false;
            } else {
                rest();
            }
        };

        const pressed = (event: KeyboardEvent) => {
            const target = event.target as Element;

            if (event.key === "Enter" && target.closest(".app-sidebar .searchbox-card input")) {
                rested.current = false;
            } else if (event.key !== "Tab" && event.key !== "Shift" && target.closest('.app-sidebar [role="tree"]')) {
                rest();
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
