/**
 * A refresh, by pull-to-refresh or reload, resets the view: the reader stays on the same page, or on the contents menu,
 * with everything collapsed and scrolled to the top. The place in the app and the Back list are kept.
 */

import { isStacked } from "../../app/screen";
import { readStored, store } from "../../app/storage";
import { readScroll } from "./scrollPosition";

/** Set when the page is left while the reader is on the menu, for the load that follows. */
const MENU_KEY = "tutorial:on-menu";

/** Whether this load is a refresh. A page the phone dropped to save memory comes back as it was left. */
export const reloaded =
    (performance.getEntriesByType?.("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "reload" &&
    !(document as { wasDiscarded?: boolean }).wasDiscarded;

function readOnMenu(): boolean {
    return readStored(MENU_KEY, true) === "1";
}

/** Whether the refresh came from the menu, where it sits above the lesson. */
export const reloadedOnMenu = reloaded && readOnMenu();

/** Call as the page is left. */
export function noteOnMenu() {
    const menu = document.querySelector<HTMLElement>(".app-sidebar");
    // With the menu open there is either no lesson to measure, or the reader has not scrolled down to it.
    const onMenu = isStacked() && !menu?.hidden && !((readScroll()?.top ?? -1) >= 0);

    // Without storage a refresh shows the page.
    store(MENU_KEY, onMenu ? "1" : "0", true);
}
