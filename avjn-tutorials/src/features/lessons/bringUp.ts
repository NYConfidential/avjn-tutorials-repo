/**
 * Scrolls a box or part to the top, where its header stays pinned while it is read. Says whether anything moved, so
 * that a header which is already there can close its box instead.
 */
export function bringUp(part: Element): boolean {
    const before = part.getBoundingClientRect().top;
    part.scrollIntoView({ block: "start" });

    // A long subsection title is cut to two lines once it is pinned, so the place to stop rises: go there again.
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => part.scrollIntoView({ block: "start" })));

    return Math.abs(part.getBoundingClientRect().top - before) > 2;
}
