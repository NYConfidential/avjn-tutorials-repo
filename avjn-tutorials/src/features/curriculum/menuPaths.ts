/** Which IDs of the contents menu lie on the way to one. */
import { type MenuItem, parentId } from "./menuTree";

/** Every ancestor of a dotted ID, e.g. "13.5.2.1" → ["13", "13.5", "13.5.2"]. */
export function ancestorIds(id: string): string[] {
    const parts = id.split(".");
    return parts.slice(1).map((_, i) => parts.slice(0, i + 1).join("."));
}

/** Until a module's content loads the menu lists only its topics, so a section or subsection shows as its topic. */
export function menuIdFor(id: string | null, ids: Set<string>): string | null {
    let current = id;

    while (current !== null && !ids.has(current)) {
        current = parentId(current);
    }

    return current;
}

export function collectIds(items: MenuItem[], into = new Set<string>()): Set<string> {
    for (const item of items) {
        into.add(item.id);
        collectIds(item.children, into);
    }

    return into;
}

/** Open flags for the path down to an item, the item included, so a picked topic shows its sections. */
export function pathTo(id: string | null): Record<string, boolean> {
    return id === null ? {} : Object.fromEntries([...ancestorIds(id), id].map((part) => [part, true]));
}
