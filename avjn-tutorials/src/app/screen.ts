/** The screen's layout and what scrolls in it, asked in one place. */

/** The phone layout, where the contents menu sits above the lesson and the whole page scrolls. Matches App.css. */
export const STACKED_QUERY = "(max-width: 800px)";

/** Sent when a step of the page's search moves the page, so that the move isn't taken for the reader's own. */
export const SEARCH_STEP = "search-step";

/** A phone held upright, where the open menu hides the lesson. Matches App.css. */
export const PHONE_QUERY = "(max-width: 600px)";

export function isStacked(): boolean {
    return window.matchMedia(STACKED_QUERY).matches;
}

/** For useSyncExternalStore: calls back when the layout changes between stacked and side by side. */
export function onStackedChange(listener: () => void) {
    const query = window.matchMedia(STACKED_QUERY);
    query.addEventListener("change", listener);
    return () => query.removeEventListener("change", listener);
}

export function isPhone(): boolean {
    return window.matchMedia(PHONE_QUERY).matches;
}

/** Whether the whole page scrolls, as on phones, rather than the lesson pane on its own. */
export function pageScrolls(main: Element): boolean {
    return getComputedStyle(main).overflowY === "visible";
}

/** The lesson pane when it scrolls on its own, or null when the whole page does or there is no pane. */
export function paneScroller<T extends Element>(main: T | null | undefined): T | null {
    return main && !pageScrolls(main) ? main : null;
}

/** Shows the lesson or page from its top. */
export function scrollToTop(main: Element | null) {
    if (main && pageScrolls(main)) {
        window.scrollTo({ top: 0 });
    } else {
        main?.scrollTo({ top: 0 });
    }
}
