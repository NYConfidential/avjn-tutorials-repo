import { readStored, store } from "../../app/storage";
import { useState } from "react";

const KEY = "color-order";

type Orders = Record<string, string[]>;

function readAll(): Orders {
    try {
        const kept: unknown = JSON.parse(readStored(KEY) ?? "{}");
        return kept && typeof kept === "object" ? (kept as Orders) : {};
    } catch {
        return {};
    }
}

/**
 * A group's colors in the order chosen on this device. A color no longer in the group is left out of a kept order, and
 * a new one goes to its end.
 */
export function useColorOrder(group: string, colors: string[]) {
    const [order, setOrder] = useState(() => {
        const saved = readAll()[group];
        const kept = Array.isArray(saved) ? saved.filter((color) => colors.includes(color)) : [];
        return [...kept, ...colors.filter((color) => !kept.includes(color))];
    });

    const changed = order.join() !== colors.join();

    /** Keeps an order, or forgets it when it is the group's own. */
    function save(next: string[]) {
        const all = readAll();
        delete all[group];

        store(KEY, JSON.stringify(next.join() === colors.join() ? all : { ...all, [group]: next }));
    }

    function reset() {
        setOrder(colors);
        save(colors);
    }

    return { order, setOrder, save, reset, changed };
}
