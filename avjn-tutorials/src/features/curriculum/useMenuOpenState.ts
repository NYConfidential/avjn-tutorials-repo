import { useAppDispatch, useAppSelector } from "../../app/hooks";
import type { CurriculumModule } from "../../types/curriculum";
import { fetchModuleContent } from "../content/lessonsSlice";
import { reloaded } from "../navigation/reload";
import type { useMenuSearch } from "../search/useMenuSearch";
import { ancestorIds, pathTo } from "./menuPaths";
import { type MenuItem, parentId } from "./menuTree";
import { useMemo, useRef, useState } from "react";

interface Manual {
    /** The choices last while this matches the current pathKey or bulkKey. */
    key: string;
    /** After Expand all: everything is open but what `expanded` closes, including items whose module loads later. */
    all?: boolean;
    expanded: Record<string, boolean>;
}

interface Props {
    modules: CurriculumModule[];
    allIds: Set<string>;
    /** The menu item the lesson shows. */
    currentId: string | null;
    navigationCount: number;
    revealCount: number;
    search: ReturnType<typeof useMenuSearch>;
}

/** Which of the menu's items are open: the path to the current one, what the reader toggled, or what a search found. */
export function useMenuOpenState({ modules, allIds, currentId, navigationCount, revealCount, search }: Props) {
    const dispatch = useAppDispatch();
    const [seenReveal, setSeenReveal] = useState(revealCount);
    const startId = useAppSelector(({ curriculum }) => (curriculum.selectedNodeId ? null : curriculum.selectedPageId));
    // The first module, shown with nothing picked, stays closed until a level badge asks for it.
    const unpicked = currentId === startId && revealCount === 0;
    /** The Expand all or Collapse all button just pressed, for the menu to keep in view. */
    const bulkFromRef = useRef<HTMLElement | null>(null);

    const [manual, setManual] = useState<Manual | null>(() =>
        reloaded ? { key: `all|${navigationCount}`, all: false, expanded: {} } : null,
    );

    // Only the path to the current item is open. A toggle by hand lasts until the current item changes or is picked again.
    // Expand all and Collapse all last longer: scrolling the lesson leaves them be, and only the next pick undoes them.
    const pathKey = `${currentId}|${navigationCount}`;
    const bulkKey = `all|${navigationCount}`;
    const manualActive = manual !== null && (manual.key === pathKey || manual.key === bulkKey);

    // A tap on a level badge in the lesson makes that item current, which opens the path to it. After Expand all or
    // Collapse all, or a toggle by hand, keep those choices and open just the path on top of them.
    if (revealCount !== seenReveal) {
        setSeenReveal(revealCount);

        if (manualActive && currentId !== null) {
            setManual({
                ...manual,
                key: manual.key === bulkKey ? bulkKey : pathKey,
                expanded: { ...manual.expanded, ...pathTo(parentId(currentId)) },
            });
        }
    }

    // While searching, the paths to all matches are open, and toggles by hand last until the search changes. They are
    // kept apart from the reader's own, so clearing the search puts the menu back as it was.
    const [searchManual, setSearchManual] = useState<Manual | null>(null);

    const hitPaths = useMemo(
        () => Object.fromEntries(search.hits.flatMap((hit) => ancestorIds(hit.id)).map((id) => [id, true])),
        [search.hits],
    );

    const searched = useMemo(() => {
        const own = searchManual?.key === search.key ? searchManual : null;
        const all = own?.all ? Object.fromEntries([...allIds].map((id) => [id, true])) : null;
        const none = own?.all === false;
        return { ...(all ?? (none ? {} : hitPaths)), ...own?.expanded };
    }, [searchManual, search.key, allIds, hitPaths]);

    const usual = useMemo(() => {
        if (!manualActive) {
            return unpicked ? {} : pathTo(currentId);
        }

        return manual.all ? { ...Object.fromEntries([...allIds].map((id) => [id, true])), ...manual.expanded } : manual.expanded;
    }, [manualActive, manual, currentId, unpicked, allIds]);

    const expanded = search.active ? searched : usual;

    function loadContent(item: MenuItem) {
        dispatch(fetchModuleContent(item.module));
    }

    function setOpen(item: MenuItem, open: boolean) {
        if (open) {
            loadContent(item);
        }

        if (search.active) {
            const own = searchManual?.key === search.key ? searchManual : null;
            setSearchManual({ key: search.key, all: own?.all, expanded: { ...own?.expanded, [item.id]: open } });
            return;
        }

        // A toggle after Expand all or Collapse all keeps that choice going.
        const key = manual?.key === bulkKey ? bulkKey : pathKey;
        setManual({ key, all: manualActive && manual.all, expanded: { ...expanded, [item.id]: open } });
    }

    function setAllOpen(open: boolean, button: HTMLElement) {
        if (open) {
            // Topics list their sections and subsections only once their module's content has loaded.
            modules.forEach((module) => dispatch(fetchModuleContent(module)));
        }

        if (search.active) {
            setSearchManual({ key: search.key, all: open, expanded: {} });
        } else {
            setManual({ key: bulkKey, all: open, expanded: {} });
        }
        bulkFromRef.current = button;
    }

    return { expanded, manualActive, setOpen, setAllOpen, loadContent, bulkFromRef };
}
