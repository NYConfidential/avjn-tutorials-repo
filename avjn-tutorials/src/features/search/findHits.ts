import type { MenuItem } from "../curriculum/menuTree";
import type { Matcher } from "./matcher";
import { type Field, FIELDS, type Passage } from "./searchIndex";
import type { SearchOptions } from "./searchSlice";

/** A menu item that matches. */
export interface Hit {
    id: string;
    /** The best place in it that matches. */
    field: Field;
    /** The deep-link path to go to, when not the item itself. */
    anchor?: string;
    /** Matches in what is under the name: its text, types, code and questions. */
    count: number;
    /** Matches in the name itself. */
    named: number;
}

function looksAt(field: Field, options: SearchOptions): boolean {
    switch (field) {
        case "title":
            return options.titles;
        case "text":
            return options.areas.text;
        case "type":
            return options.areas.types;
        case "code":
            return options.code;
        default:
            return options.areas[field];
    }
}

/** The matching items, in the menu's order. */
export function findHits(items: MenuItem[], passages: Map<string, Passage[]>[], matcher: Matcher, options: SearchOptions): Hit[] {
    const found = new Map<string, { field: Field; anchor?: string; count: number }>();
    const rank = (field: Field) => FIELDS.indexOf(field);

    for (const map of passages) {
        for (const [id, list] of map) {
            for (const passage of list) {
                if (
                    looksAt(passage.field, options) &&
                    // The code of a quiz or interview question counts only when those are searched.
                    (passage.field !== "code" || practiceAllowed(id, options)) &&
                    matcher.test(passage.text)
                ) {
                    const before = found.get(id);
                    const better = !before || rank(passage.field) < rank(before.field);

                    found.set(id, {
                        field: better ? passage.field : before.field,
                        anchor: better ? passage.anchor : before.anchor,
                        count: (before?.count ?? 0) + matcher.ranges(passage.text).length,
                    });
                }
            }
        }
    }

    const hits: Hit[] = [];

    function walk(item: MenuItem) {
        const under = found.get(item.id);

        if (options.titles && matcher.test(item.title)) {
            const named = matcher.ranges(item.title).length;
            hits.push({ id: item.id, field: "title", count: under?.count ?? 0, named });
        } else if (under) {
            hits.push({ id: item.id, ...under, named: 0 });
        }

        item.children.forEach(walk);
    }

    items.forEach(walk);
    return hits;
}

function practiceAllowed(id: string, options: SearchOptions): boolean {
    if (id.endsWith(".quizzes")) {
        return options.areas.quizzes;
    }

    return !id.endsWith(".interview") || options.areas.interview;
}
