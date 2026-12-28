/*
 * On a phone a section's and a subsection's header show their title in one row, cut off with "…" (levelMenu.css).
 * data-open on a header shows its whole title.
 */
const HEADER = ".node-section > .level-head, .subsection > header";

const onPhone = () => window.matchMedia?.("(max-width: 600px)").matches ?? false;

const isCut = (text: HTMLElement) => text.scrollWidth > text.clientWidth;

/** Opens a cut title, or closes an open one. False where a tap on the title has nothing to open or close. */
export function toggleTitle(title: Element): boolean {
    const header = title.closest<HTMLElement>(HEADER);
    const text = title.querySelector<HTMLElement>(".one-row");

    if (!header || !text || !onPhone() || (header.dataset.open === undefined && !isCut(text))) {
        return false;
    }

    header.toggleAttribute("data-open");
    return true;
}

/** Opens the title that holds a search's match, where the match is in the part that is cut off. */
export function openAtMatch(match: Range) {
    const text = match.startContainer.parentElement?.closest<HTMLElement>(".one-row");

    if (!text || !onPhone() || !isCut(text)) {
        return;
    }

    // The "…" takes the place of about one more letter.
    const shown = text.getBoundingClientRect().right - parseFloat(getComputedStyle(text).fontSize);

    if (match.getBoundingClientRect().right > shown) {
        text.closest<HTMLElement>(HEADER)?.setAttribute("data-open", "");
    }
}
