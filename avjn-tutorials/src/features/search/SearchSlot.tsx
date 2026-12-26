import type { SearchPanel } from "./SearchPanel";
import type { MenuSearch } from "./useMenuSearch";
import { createElement, type ReactNode, useEffect, useState } from "react";

let loaded: typeof SearchPanel | undefined;

interface SearchSlotProps {
    open: boolean;
    search: MenuSearch;
    /** Shown in the search card's foot while it is open, and on their own otherwise. */
    actions: ReactNode;
}

/**
 * The search panel's place above the contents menu. The panel is fetched just after the first screen, so it stays out
 * of what a phone has to load first. It is already there by the time Search is tapped, and so renders during the tap,
 * which a phone's keyboard needs.
 */
export function SearchSlot({ open, search, actions }: SearchSlotProps) {
    const [panel, setPanel] = useState(() => loaded);

    useEffect(() => {
        if (!panel) {
            import("./SearchPanel").then(
                (module) => {
                    loaded = module.SearchPanel;
                    setPanel(() => loaded);
                },
                // Offline, or a new version replaced the file: the next visit tries again.
                () => {},
            );
        }
    }, [panel]);

    return open && panel ? createElement(panel, { search, footer: actions }) : actions;
}
