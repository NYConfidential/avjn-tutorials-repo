import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { isStacked, pageScrolls } from "../../app/screen";
import { uiZoom } from "../../app/uiZoom";
import { reloaded } from "../navigation/reload";
import { clearCard } from "../search/clearCard";
import { firstShown } from "../search/searchSlice";
import type { useMenuSearch } from "../search/useMenuSearch";
import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";

/** How long after the reader last touched the menu it stays put while the lesson scrolls. */
const MENU_IDLE_MS = 1500;

/**
 * After a tap on a level badge in the lesson. On phones the menu sits above the lesson, so bring the page up: all the way
 * to the top when the row fits on the first screen, else far enough to center the row. Then give the row the keyboard
 * focus and ring it briefly so the eye finds it. Where the menu scrolls on its own, the menu scrolls to it instead.
 */
function showFromBadge(row: HTMLElement) {
    if (isStacked()) {
        const rowBottom = row.getBoundingClientRect().bottom + window.scrollY;

        if (rowBottom < window.innerHeight * 0.85) {
            window.scrollTo({ top: 0 });
        } else {
            row.scrollIntoView({ block: "center" });
        }
    }

    row.parentElement?.focus({ preventScroll: true });
    row.removeAttribute("data-revealed");
    // Reading the layout restarts the ring when the same row is shown twice in a row.
    void row.offsetWidth;
    row.setAttribute("data-revealed", "");
    row.addEventListener("animationend", () => row.removeAttribute("data-revealed"), { once: true });
}

interface Props {
    treeRef: RefObject<HTMLUListElement | null>;
    currentId: string | null;
    expanded: Record<string, boolean>;
    navigationCount: number;
    revealCount: number;
    manualActive: boolean;
    search: ReturnType<typeof useMenuSearch>;
    /** Whether the menu's own search is open. */
    searchOpen: boolean;
    bulkFromRef: RefObject<HTMLElement | null>;
}

/**
 * Where the menu is scrolled to: it follows the current item and a search's matches, and on phones keeps the lesson
 * below it from shifting as rows open and close.
 */
export function useMenuScroll(props: Props) {
    const { treeRef, currentId, expanded, navigationCount, revealCount, manualActive, search, searchOpen, bulkFromRef } = props;
    const dispatch = useAppDispatch();
    const reveal = useRef<{ picked: boolean; badge?: boolean } | null>(null);
    const lastNavigation = useRef(navigationCount);
    const lastReveal = useRef(revealCount);
    const lastMenuInput = useRef(0);
    const lessonTop = useRef<number | null>(null);
    // A refresh leaves the menu at its top rather than scrolled to the current item.
    const skipReveal = useRef(reloaded);

    useEffect(() => {
        if (!currentId) {
            return;
        }

        if (skipReveal.current) {
            skipReveal.current = false;
            return;
        }

        const badge = revealCount !== lastReveal.current;
        reveal.current = { picked: badge || navigationCount !== lastNavigation.current, badge };
        lastNavigation.current = navigationCount;
        lastReveal.current = revealCount;
    }, [currentId, navigationCount, revealCount]);

    // On phones the menu sits above the lesson, so opening and closing its rows would shift what the reader is looking
    // at. Browsers with scroll anchoring keep the lesson still on their own; for the rest, make up the difference.
    useEffect(() => {
        const main = document.querySelector<HTMLElement>(".app-main");

        if (!main || CSS.supports("overflow-anchor", "auto")) {
            return;
        }

        const remember = () => {
            lessonTop.current = pageScrolls(main) ? main.getBoundingClientRect().top : null;
        };

        remember();
        window.addEventListener("scroll", remember, { passive: true });
        window.addEventListener("resize", remember);

        return () => {
            window.removeEventListener("scroll", remember);
            window.removeEventListener("resize", remember);
        };
    }, []);

    useLayoutEffect(() => {
        const main = document.querySelector<HTMLElement>(".app-main");
        const before = lessonTop.current;

        if (!main || before === null) {
            return;
        }

        const shift = main.getBoundingClientRect().top - before;

        // Only for changes from scrolling, and only while the reader is in the lesson rather than looking at the menu.
        const fromScrolling = navigationCount === lastNavigation.current && !manualActive && !search.active;

        if (shift !== 0 && fromScrolling && before < 0) {
            window.scrollBy(0, shift);
        }

        lessonTop.current = main.getBoundingClientRect().top;
    }, [expanded, navigationCount, manualActive, search.active]);

    // After Expand all or Collapse all the menu changes height, so keep the button that was pressed where the reader is.
    useLayoutEffect(() => {
        bulkFromRef.current?.scrollIntoView({ block: "nearest" });
        bulkFromRef.current = null;
    }, [expanded, bulkFromRef]);

    // Remember when the reader last used the menu, so scrolling the lesson doesn't pull the menu out from under them.
    useEffect(() => {
        const sidebar = treeRef.current?.closest<HTMLElement>(".app-sidebar");

        if (!sidebar) {
            return;
        }

        const touched = () => {
            lastMenuInput.current = performance.now();
        };

        const types = ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"] as const;
        types.forEach((type) => sidebar.addEventListener(type, touched, { passive: true }));

        return () => types.forEach((type) => sidebar.removeEventListener(type, touched));
    }, [treeRef]);

    // Keep the current item in view inside the menu, once its row is on screen. On phones the menu doesn't scroll on its
    // own, so leave the page be. A pick shows at once; a change from scrolling glides, unless reduced motion is asked for,
    // and waits while the reader is using the menu.
    useEffect(() => {
        const pending = reveal.current;
        const tree = treeRef.current;
        const sidebar = tree?.closest<HTMLElement>(".app-sidebar");
        const row = currentId ? tree?.querySelector(`[data-id="${currentId}"] > .tree-row`) : null;

        if (!pending || !sidebar || !row) {
            return;
        }

        reveal.current = null;

        if (pending.badge) {
            showFromBadge(row as HTMLElement);
        }

        if (sidebar.scrollHeight <= sidebar.clientHeight) {
            return;
        }

        if (!pending.picked && (search.active || performance.now() - lastMenuInput.current < MENU_IDLE_MS)) {
            return;
        }

        const rowBox = row.getBoundingClientRect();
        const sidebarBox = sidebar.getBoundingClientRect();
        // Expand all and Collapse all stay pinned to the menu's edges, so the room for rows is what lies between them.
        // The search box, while open, is pinned above them.
        const pinned = sidebar.querySelector(".searchbox-top") ?? sidebar.querySelector(".tree-actions-top");
        const pinnedTop = pinned?.getBoundingClientRect().bottom;
        const pinnedBottom = sidebar.querySelector(".tree-actions-bottom")?.getBoundingClientRect().top;
        const top = Math.max(sidebarBox.top, pinnedTop ?? sidebarBox.top);
        const bottom = Math.min(sidebarBox.bottom, pinnedBottom ?? sidebarBox.bottom);
        let delta = 0;

        if (pending.badge && (rowBox.top < top || rowBox.bottom > bottom)) {
            // A tap on a badge asked for this row, so put it in the middle of the menu.
            delta = (rowBox.top + rowBox.bottom) / 2 - (top + bottom) / 2;
        } else if (rowBox.top < top) {
            delta = rowBox.top - top - 8;
        } else if (rowBox.bottom > bottom) {
            delta = rowBox.bottom - bottom + 8;
        }

        if (delta !== 0) {
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            sidebar.scrollTo({
                top: sidebar.scrollTop + delta / uiZoom(),
                behavior: pending.picked || reduce ? "auto" : "smooth",
            });
        }
    });

    // A new search brings its first match to the very top, right under the search card, and ‹ and › bring theirs into
    // view. "Elsewhere" lands on the first match too, with the focus, so that no keyboard opens.
    const currentHit = search.hits[search.index]?.id;
    const shownHit = useRef("");
    const toFirst = useAppSelector((state) => state.search.toFirst);

    useEffect(() => {
        if (!currentHit) {
            return;
        }

        if (toFirst && search.index !== 0) {
            search.restart();
            return;
        }

        const fresh = search.moves === 0 || toFirst;
        // Files still arriving put rows above a new search's first match, so it is brought up again.
        const at = `${search.key}|${search.moves}|${fresh ? `${currentHit}|${search.loading}` : ""}`;

        if (!toFirst && shownHit.current === at) {
            return;
        }

        const show = () => {
            const item = treeRef.current?.querySelector<HTMLElement>(`[data-id="${currentHit}"]`);
            const row = item?.querySelector<HTMLElement>(":scope > .tree-row");
            const sidebar = treeRef.current?.closest<HTMLElement>(".app-sidebar");

            if (!item || !row || !sidebar) {
                return;
            }

            shownHit.current = at;

            if (toFirst) {
                item.focus({ preventScroll: true });
                dispatch(firstShown());
            }

            // Behind a page's search, the menu moves only where it scrolls on its own: not the page being read.
            if (fresh && (searchOpen || toFirst)) {
                // Flush under the card, without the room other steps leave above a match.
                clearCard(row, 0);
                row.scrollIntoView({ block: "start" });
                row.style.scrollMarginTop = "";
            } else if (!fresh || sidebar.scrollHeight > sidebar.clientHeight) {
                clearCard(row);
                row.scrollIntoView({ block: "nearest" });
                row.style.scrollMarginTop = "";
            }
        };

        if (!fresh) {
            show();
            return;
        }

        // A moment for the card to measure itself and the paths to the match to open.
        const timer = window.setTimeout(show, 100);
        return () => window.clearTimeout(timer);
    });
}
