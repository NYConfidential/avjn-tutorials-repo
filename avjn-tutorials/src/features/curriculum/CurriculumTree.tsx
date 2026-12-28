import { useAppDispatch, useAppSelector, useAppStore } from "../../app/hooks";
import { tutorial } from "../../app/tutorials";
import { Tag } from "../../components/Tag";
import type { CurriculumModule } from "../../types/curriculum";
import { leaveMenuStep } from "../navigation/history";
import { clearCard } from "../search/clearCard";
import type { Hit } from "../search/findHits";
import { resultOpened, searchOpened } from "../search/searchSlice";
import { SearchSlot } from "../search/SearchSlot";
import { useMenuSearch } from "../search/useMenuSearch";
import { BulkActions } from "./BulkActions";
import { anchorSelected, assessmentAnchorSelected, assessmentSelected, nodeSelected, practiceFromSet } from "./curriculumSlice";
import { collectIds, menuIdFor } from "./menuPaths";
import { buildMenuTree, flattenVisible, type MenuItem } from "./menuTree";
import { TreeItem, type TreeState } from "./TreeItem";
import { onTreeKeyDown } from "./treeKeys";
import { useMenuOpenState } from "./useMenuOpenState";
import { useMenuScroll } from "./useMenuScroll";
import { useLayoutEffect, useMemo, useRef, useState } from "react";

/** One empty list, so that what follows the hits sees no change while there is no search. */
const NO_HITS: Hit[] = [];
const NO_BY_ID = new Map<string, Hit>();

interface Props {
    modules: CurriculumModule[];
    /** Called when the reader picks an item. */
    onPick?: () => void;
}

/**
 * The contents menu: a tree of modules, their lessons, the lessons' topics, their sections and subsections.
 * It follows the WAI-ARIA tree pattern: arrow keys move, Right and Left open and close, Enter or Space picks.
 */
export function CurriculumTree({ modules, onPick }: Props) {
    const dispatch = useAppDispatch();
    const byModuleId = useAppSelector((state) => state.lessons.byModuleId);
    const selectedNodeId = useAppSelector((state) => state.curriculum.selectedNodeId);
    const activeNodeId = useAppSelector((state) => state.curriculum.activeNodeId);
    const navigationCount = useAppSelector((state) => state.curriculum.navigationCount);
    const revealCount = useAppSelector((state) => state.curriculum.revealCount);
    const [focusedId, setFocusedId] = useState<string | null>(null);
    const treeRef = useRef<HTMLUListElement>(null);

    const items = useMemo(() => buildMenuTree(modules, byModuleId, tutorial.topicPractice), [modules, byModuleId]);
    const allIds = useMemo(() => collectIds(items), [items]);
    // The highlight follows what the lesson shows: the last pick, then wherever the reader scrolls.
    const currentId = menuIdFor(activeNodeId ?? selectedNodeId, allIds);

    const searchOpen = useAppSelector((state) => state.search.open && state.search.scope === "all");
    // A page opened from the results leaves them showing in the menu.
    const showResults = useAppSelector((state) => state.search.open && (state.search.scope === "all" || state.search.fromMenu));
    // Read at the pick only, so that new counts don't redraw the whole menu.
    const store = useAppStore();
    const menuSearch = useMenuSearch(items, modules);

    const search = useMemo(
        () =>
            showResults ? menuSearch : { ...menuSearch, active: false, key: "", matcher: null, hits: NO_HITS, byId: NO_BY_ID },
        [showResults, menuSearch],
    );

    const { expanded, manualActive, setOpen, setAllOpen, loadContent, bulkFromRef } = useMenuOpenState({
        modules,
        allIds,
        currentId,
        navigationCount,
        revealCount,
        search,
    });

    const visible = useMemo(() => flattenVisible(items, expanded), [items, expanded]);
    const visibleIds = new Set(visible.map((item) => item.id));
    const tabStopId = [focusedId, currentId].find((id) => id !== null && visibleIds.has(id)) ?? visible[0]?.id ?? null;

    useMenuScroll({
        treeRef,
        currentId,
        expanded,
        navigationCount,
        revealCount,
        manualActive,
        search,
        searchOpen,
        bulkFromRef,
    });

    function select(item: MenuItem) {
        // The pick becomes the current item, which opens the path to it.
        loadContent(item);

        // A match in a code example or a question goes to that exact place.
        const anchor = search.byId.get(item.id)?.anchor;
        const { totals, fromMenu } = store.getState().search;
        const practice = item.level === "quizzes" || item.level === "interview";

        // A topic, section or subsection is searched from its first match. A module's or lesson's page only lists what
        // is in it. A topic's quizzes and interview questions open in a panel, which the page search can't reach.
        if (practice ? item.depth === 1 && search.byId.has(item.id) : item.depth > 1 && totals[item.id]?.onPage) {
            dispatch(resultOpened(item.id));
        } else if (!practice && fromMenu) {
            dispatch(searchOpened("all"));
        }

        leaveMenuStep(anchor ?? item.id);
        dispatch(practiceFromSet(null));

        // A module's Quizzes and Interview Questions are pages of their own; a topic's are part of its page.
        if ((item.level === "quizzes" || item.level === "interview") && item.depth === 1) {
            const page = { moduleId: item.module.id, kind: item.level };
            dispatch(
                anchor
                    ? assessmentAnchorSelected({ ...page, anchorId: anchor.slice(anchor.indexOf("/") + 1) })
                    : assessmentSelected(page),
            );
        } else {
            dispatch(anchor ? anchorSelected({ anchorId: anchor, nodeId: item.id }) : nodeSelected(item.id));
        }

        onPick?.();
    }

    function focusItem(id: string) {
        setFocusedId(id);
        const target = treeRef.current?.querySelector<HTMLElement>(`[data-id="${id}"]`);
        const row = target?.querySelector<HTMLElement>(":scope > .tree-row");

        if (row) {
            clearCard(row);
        }

        target?.focus();
    }

    // Rows that are not redrawn keep these, so they stay the same while calling what the latest render made.
    const latest = useRef({ setOpen, select });
    useLayoutEffect(() => {
        latest.current = { setOpen, select };
    });

    const [actions] = useState(() => ({
        setOpen: (item: MenuItem, open: boolean) => latest.current.setOpen(item, open),
        select: (item: MenuItem) => latest.current.select(item),
    }));

    const tree: TreeState = {
        currentId,
        tabStopId,
        expanded,
        search,
        currentHit: search.hits[search.index]?.id,
        ...actions,
        setFocusedId,
    };

    return (
        <Tag name="CurriculumTree">
            <nav className="curriculum-tree" aria-label="Contents">
                <SearchSlot
                    open={searchOpen}
                    search={search}
                    found={menuSearch.hits}
                    actions={<BulkActions place="top" onSetAll={setAllOpen} />}
                />
                <ul
                    role="tree"
                    aria-label="Contents"
                    ref={treeRef}
                    onKeyDown={(e) => onTreeKeyDown(e, { visible, expanded, focusItem, setOpen, select })}
                >
                    {items.map((item, i) => (
                        <TreeItem key={item.id} item={item} index={i} siblings={items} tree={tree} />
                    ))}
                </ul>
                <BulkActions place="bottom" onSetAll={setAllOpen} />
            </nav>
        </Tag>
    );
}
