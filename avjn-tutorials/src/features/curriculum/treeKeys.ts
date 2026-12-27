import { type MenuItem, parentId } from "./menuTree";
import type { KeyboardEvent } from "react";

interface Actions {
    visible: MenuItem[];
    expanded: Record<string, boolean>;
    focusItem: (id: string) => void;
    setOpen: (item: MenuItem, open: boolean) => void;
    select: (item: MenuItem) => void;
}

/** The keys of the WAI-ARIA tree pattern: arrows move, Right and Left open and close, Enter or Space picks. */
export function onTreeKeyDown(e: KeyboardEvent<HTMLUListElement>, { visible, expanded, focusItem, setOpen, select }: Actions) {
    const id = (e.target as HTMLElement).closest<HTMLElement>("[role=treeitem]")?.dataset.id;
    const index = visible.findIndex((item) => item.id === id);
    const item = visible[index];

    if (!item) {
        return;
    }

    const open = Boolean(expanded[item.id]);
    let handled = true;

    switch (e.key) {
        case "ArrowDown":
            if (index < visible.length - 1) {
                focusItem(visible[index + 1].id);
            }
            break;
        case "ArrowUp":
            if (index > 0) {
                focusItem(visible[index - 1].id);
            }
            break;
        case "Home":
            focusItem(visible[0].id);
            break;
        case "End":
            focusItem(visible[visible.length - 1].id);
            break;
        case "ArrowRight":
            if (item.expandable && !open) {
                setOpen(item, true);
            } else if (open && item.children.length > 0) {
                focusItem(item.children[0].id);
            }
            break;
        case "ArrowLeft": {
            const parent = parentId(item.id);

            if (item.expandable && open) {
                setOpen(item, false);
            } else if (parent) {
                focusItem(parent);
            }
            break;
        }
        case "Enter":
        case " ":
            select(item);
            break;
        default:
            handled = false;
    }

    if (handled) {
        e.preventDefault();
    }
}
