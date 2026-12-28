/*
 * On a phone a subsection's header pinned at the top shows its title in one row, cut off with "…" (levelMenu.css).
 * data-open on the header shows its whole title, until the header leaves that place (useStuckTitle).
 */

/** Opens a cut title, or closes an open one. False where a tap on the title has nothing to open or close. */
export function toggleTitle(title: Element): boolean {
    const header = title.closest<HTMLElement>(".subsection > header");
    const text = title.querySelector<HTMLElement>(".one-row");
    const onPhone = window.matchMedia?.("(max-width: 600px)").matches;

    if (!header || !text || !onPhone || (header.dataset.open === undefined && text.scrollWidth <= text.clientWidth)) {
        return false;
    }

    header.toggleAttribute("data-open");
    return true;
}
