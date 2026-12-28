import type { PageSearch } from "./PageSearch";
import type { MatchTotals, SearchPanel } from "./SearchPanel";
import type { MenuSearch } from "./useMenuSearch";
import { createElement, type ReactNode, useEffect, useState } from "react";

interface Cards {
    SearchPanel: typeof SearchPanel;
    PageSearch: typeof PageSearch;
    MatchTotals: typeof MatchTotals;
}

let loaded: Cards | undefined;

/**
 * The search cards are fetched just after the first screen, so they stay out of what a phone has to load first. They
 * are already there by the time Search is tapped, and so render during the tap, which a phone's keyboard needs.
 */
function useSearchCards() {
    const [cards, setCards] = useState(() => loaded);

    useEffect(() => {
        if (!cards) {
            Promise.all([import("./SearchPanel"), import("./PageSearch")]).then(
                ([panel, page]) => {
                    loaded = { SearchPanel: panel.SearchPanel, PageSearch: page.PageSearch, MatchTotals: panel.MatchTotals };
                    setCards(loaded);
                },
                // Offline, or a new version replaced the files: the next visit tries again.
                () => {},
            );
        }
    }, [cards]);

    return cards;
}

interface SearchSlotProps {
    open: boolean;
    search: MenuSearch;
    /** Every match in the tutorial, also while the menu shows none. */
    found: MenuSearch["hits"];
    /** Shown in the search card's foot while it is open, and on their own otherwise. */
    actions: ReactNode;
}

/** The whole tutorial's search, above the contents menu. */
export function SearchSlot({ open, search, found, actions }: SearchSlotProps) {
    const cards = useSearchCards();
    return (
        <>
            {cards && createElement(cards.MatchTotals, { hits: search.hits, found })}
            {open && cards ? createElement(cards.SearchPanel, { search, footer: actions }) : actions}
        </>
    );
}

/** The open page's search, above the lesson. */
export function PageSearchSlot({ open, onElsewhere }: { open: boolean; onElsewhere: () => void }) {
    const cards = useSearchCards();
    return open && cards ? createElement(cards.PageSearch, { onElsewhere }) : null;
}
