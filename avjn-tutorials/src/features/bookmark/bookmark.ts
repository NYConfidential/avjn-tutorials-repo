/**
 * The reader's one bookmark per tutorial: the dotted ID of a subsection, or of the section or page above the first one.
 * It is kept in this browser.
 */
import { readStored, store } from "../../app/storage";
import { tutorial } from "../../app/tutorials";
import { useSyncExternalStore } from "react";

const KEY = `${tutorial.id}-tutorial:bookmark`;
const listeners = new Set<() => void>();

function read(): string | null {
    return readStored(KEY) || null;
}

let current = read();

/** Keeps `id` as the bookmark, or removes it with null. */
export function setBookmark(id: string | null) {
    current = id;
    // Storage has no remove here: an empty value reads as none.
    store(KEY, id ?? "");
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
}

export function useBookmark(): string | null {
    return useSyncExternalStore(subscribe, () => current);
}
