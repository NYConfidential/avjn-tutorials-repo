/**
 * Before a menu row is scrolled into view, leaves it room under the menu's pinned search card. The height is set on the
 * one row: as a custom property on the menu it made every pick restyle all of its rows.
 */
export function clearCard(row: HTMLElement, gap = 12) {
    const card = row.closest(".app-sidebar")?.querySelector<HTMLElement>(".searchbox-top");
    row.style.scrollMarginTop = card ? `${card.offsetHeight + gap}px` : "";
}
