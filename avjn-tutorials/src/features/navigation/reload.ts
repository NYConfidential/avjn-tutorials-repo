/**
 * A refresh, by pull-to-refresh or reload, resets the view: the reader stays on the same page, or on the contents menu,
 * with everything collapsed and scrolled to the top. The place in the app and the Back list are kept.
 */

import { STACKED_QUERY } from "../layout/useSidebarWidth";
import { readScroll } from "./scrollPosition";

/** Set when the page is left while the reader is on the menu, for the load that follows. */
const MENU_KEY = "tutorial:on-menu";

/** Whether this load is a refresh. A page the phone dropped to save memory comes back as it was left. */
export const reloaded =
    (performance.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "reload" &&
    !(document as { wasDiscarded?: boolean }).wasDiscarded;

function readOnMenu(): boolean {
    try {
        return sessionStorage.getItem(MENU_KEY) === "1";
    } catch {
        return false;
    }
}

/** Whether the refresh came from the menu, where it sits above the lesson. */
export const reloadedOnMenu = reloaded && readOnMenu();

/** Call as the page is left. */
export function noteOnMenu() {
    const menu = document.querySelector<HTMLElement>(".app-sidebar");
    // With the menu open there is either no lesson to measure, or the reader has not scrolled down to it.
    const onMenu = window.matchMedia(STACKED_QUERY).matches && !menu?.hidden && !((readScroll()?.top ?? -1) >= 0);

    try {
        sessionStorage.setItem(MENU_KEY, onMenu ? "1" : "0");
    } catch {
        // Without storage a refresh shows the page.
    }
}
