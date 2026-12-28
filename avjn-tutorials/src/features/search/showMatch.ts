import { isStacked, pageScrolls } from "../../app/screen";
import { uiZoom } from "../../app/uiZoom";
import { openAtMatch } from "../lessons/oneRow";
import { clearCard } from "./clearCard";

/** The room left above a match, in the page's pixels. */
const GAP = 8;

/** The nearest part of the page, from an element up, that is pinned as the page scrolls. */
function pinned(element: Element | null): Element | null {
    while (element && getComputedStyle(element).position !== "sticky") {
        element = element.parentElement;
    }

    return element;
}

/** The pinned header lying over a point of the screen, unless the match is part of it. */
function coveredBy(match: Range, x: number, y: number): Element | null {
    const element = document.elementFromPoint?.(x, y) ?? null;

    if (!element || element.contains(match.startContainer)) {
        return null;
    }

    const cover = pinned(element);
    return cover && !cover.contains(match.startContainer) ? cover : null;
}

/**
 * The most layers ever pinned over a match: the search box, "Type definitions", a type's header and its Description's
 * bar, with room for more.
 */
const LAYERS = 8;

let again = 0;

/**
 * Scrolls the page until a match sits just under the pinned search box, where one is open, and any headers pinned
 * below that.
 */
export function showMatch(range: Range) {
    openAtMatch(range);
    place(range);
    cancelAnimationFrame(again);
    // The scroll itself can move what is pinned, as a phone's header closes, so the place is checked once more.
    again = requestAnimationFrame(() => {
        if (range.startContainer.isConnected) {
            place(range);
        }
    });
}

function place(range: Range) {
    const main = document.querySelector<HTMLElement>(".app-main");
    const box = document.querySelector<HTMLElement>(".page-search .searchbox-top");

    if (!main) {
        return;
    }

    const zoom = uiZoom();
    const onPage = pageScrolls(main);
    const by = (delta: number) => (onPage ? window : main).scrollBy({ top: delta / zoom });
    const pane = onPage ? 0 : main.getBoundingClientRect().top;
    // Where an element stays once pinned. On a phone that clears the update bar and the header.
    const pinnedAt = (element: Element) => (onPage ? (parseFloat(getComputedStyle(element).top) || 0) * zoom : pane);
    // The box's bottom once it is pinned. With the search closed there is only the screen's or the pane's top, and
    // what is pinned there is cleared below, header by header.
    const top = box ? pinnedAt(box) + box.offsetHeight * zoom : pane;

    // A match in a pinned header itself doesn't move with the page while pinned: the part it heads is brought up.
    const header = pinned(range.startContainer.parentElement);

    if (header?.parentElement && header !== box && main.contains(header)) {
        by(header.parentElement.getBoundingClientRect().top - (box ? top : pinnedAt(header)) - GAP);
        return;
    }

    by(range.getBoundingClientRect().top - top - GAP);

    // Each header pinned over the match moves it down by as much as it covers.
    for (let tries = 0; tries < LAYERS; tries++) {
        const at = range.getBoundingClientRect();
        const cover = coveredBy(range, at.left + 1, at.top + at.height / 2);

        if (!cover) {
            break;
        }

        by(at.top - cover.getBoundingClientRect().bottom - GAP);
    }
}

/** Brings the menu's row for an item into view, where the menu scrolls on its own. */
export function showInMenu(id: string) {
    const row = document.querySelector<HTMLElement>(`.app-sidebar [data-id="${id}"] > .tree-row`);
    const sidebar = row?.closest<HTMLElement>(".app-sidebar");

    if (row && sidebar && !isStacked() && sidebar.scrollHeight > sidebar.clientHeight) {
        clearCard(row);
        row.scrollIntoView({ block: "nearest" });
        row.style.scrollMarginTop = "";
    }
}
