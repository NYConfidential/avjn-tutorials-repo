/** How far below the header a heading still counts as at the top: the pinned headings stand in this room. */
const PINNED_ROOM = 80;

/**
 * The section or subsection at the top of the screen, or null above the first one and where no lesson shows (on a phone,
 * behind the contents menu).
 */
export function spotOnScreen(): string | null {
    const page = document.querySelector<HTMLElement>(".app-main");

    if (!page || page.getClientRects().length === 0) {
        return null;
    }

    const header = document.querySelector(".app-header")?.getBoundingClientRect().bottom ?? 0;
    const line = Math.max(header, page.getBoundingClientRect().top) + PINNED_ROOM;
    let spot: string | null = null;

    for (const node of page.querySelectorAll<HTMLElement>(".node[id], .subsection[id]")) {
        if (node.getBoundingClientRect().top > line) {
            break;
        }

        spot = node.id;
    }

    return spot;
}
