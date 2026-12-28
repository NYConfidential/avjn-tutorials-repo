import { Tag } from "../../components/Tag";
import type { useMenuSearch } from "../search/useMenuSearch";
import { MenuRow } from "./MenuRow";
import type { MenuItem } from "./menuTree";
import { memo } from "react";

/** What every row of the menu needs to know about the whole of it. */
export interface TreeState {
    currentId: string | null;
    /** The one row the Tab key stops at. */
    tabStopId: string | null;
    expanded: Record<string, boolean>;
    search: ReturnType<typeof useMenuSearch>;
    currentHit: string | undefined;
    setOpen: (item: MenuItem, open: boolean) => void;
    select: (item: MenuItem) => void;
    setFocusedId: (id: string) => void;
}

interface Props {
    item: MenuItem;
    index: number;
    siblings: MenuItem[];
    tree: TreeState;
}

const MARKS = ["currentId", "tabStopId", "currentHit"] as const;

/**
 * Whether nothing a row or the rows under it show has changed. With a search open the menu is thousands of rows, and a
 * pick changes only a few of them.
 */
function unchanged(before: Props, after: Props) {
    const { item, tree } = after;
    const inside = (id: string | null | undefined) => id === item.id || Boolean(id?.startsWith(`${item.id}.`));

    return (
        before.item === item &&
        before.index === after.index &&
        before.siblings === after.siblings &&
        before.tree.expanded === tree.expanded &&
        before.tree.search.byId === tree.search.byId &&
        before.tree.search.matcher === tree.search.matcher &&
        MARKS.every((mark) => before.tree[mark] === tree[mark] || (!inside(before.tree[mark]) && !inside(tree[mark])))
    );
}

/** One row of the menu, with the rows under it while it is open. */
export const TreeItem = memo(function TreeItem({ item, index, siblings, tree }: Props) {
    const { currentId, tabStopId, expanded, search, currentHit, setOpen, select, setFocusedId } = tree;
    const open = item.expandable && Boolean(expanded[item.id]);
    const selected = item.id === currentId;
    const onPath = !selected && currentId !== null && currentId.startsWith(`${item.id}.`);

    const hit = search.byId.get(item.id);
    const hitClass = hit ? ` hit${item.id === currentHit ? " hit-current" : ""}` : "";

    return (
        <Tag name="TreeItem">
            <li
                role="treeitem"
                className={`tree-item tree-${item.level}`}
                data-id={item.id}
                aria-level={item.depth + 1}
                aria-posinset={index + 1}
                aria-setsize={siblings.length}
                aria-expanded={item.expandable ? open : undefined}
                aria-selected={selected}
                tabIndex={item.id === tabStopId ? 0 : -1}
                onFocus={(e) => {
                    if (e.target === e.currentTarget) {
                        setFocusedId(item.id);
                    }
                }}
            >
                <Tag name="Row">
                    <div
                        className={`tree-row${selected ? " selected" : ""}${onPath ? " on-path" : ""}${hitClass}`}
                        // The badge opens or closes what is under the item; the rest of the row shows its page.
                        onClick={(e) => {
                            if (item.expandable && (e.target as HTMLElement).closest(".level-label")) {
                                setOpen(item, !open);
                            } else {
                                select(item);
                            }
                        }}
                    >
                        {item.expandable ? (
                            <Tag name="Toggle">
                                <span
                                    className={`tree-toggle${open ? " open" : ""}`}
                                    aria-hidden="true"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpen(item, !open);
                                    }}
                                />
                            </Tag>
                        ) : (
                            <Tag name="Toggle">
                                <span className="tree-toggle leaf" aria-hidden="true" />
                            </Tag>
                        )}
                        <MenuRow item={item} hit={hit} matcher={search.matcher} />
                    </div>
                </Tag>
                {open && (
                    <ul role="group">
                        {item.loading ? (
                            <Tag name="Loading">
                                <li role="none" className="tree-item tree-loading">
                                    <div className="tree-row muted">Loading…</div>
                                </li>
                            </Tag>
                        ) : (
                            item.children.map((child, i) => (
                                <TreeItem key={child.id} item={child} index={i} siblings={item.children} tree={tree} />
                            ))
                        )}
                    </ul>
                )}
            </li>
        </Tag>
    );
}, unchanged);
