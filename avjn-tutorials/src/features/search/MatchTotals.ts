import { useAppDispatch } from "../../app/hooks";
import { levelLabel } from "../outline/levelLabels";
import type { Hit } from "./findHits";
import { matchesTotalled, type Totals } from "./searchSlice";
import { useCurrentBorder } from "./useCurrentBorder";
import { useElsewhereCount } from "./useElsewhereCount";
import { useEffect, useRef } from "react";

/** How often at most the badges take in new hits. */
const PAUSE_MS = 300;

const PRACTICE = /\.(quizzes|interview)$/;

/**
 * Adds up each item's matches with those of everything under it, for the counts in the badges. It also leaves in
 * --count-1 to --count-5 the widest badge's length at each level, so that a level's badges on a page share one width.
 * Quizzes and interview badges go with the sections.
 */
function useMatchTotals(hits: Hit[]) {
    const dispatch = useAppDispatch();

    const latest = useRef(hits);
    const timer = useRef(0);

    // Lessons arriving one by one change the hits many times over: the badges follow a few times a second, and clear at
    // once.
    useEffect(() => {
        const publish = () => {
            timer.current = 0;
            const hits = latest.current;
            const totals: Totals = {};
            const widest: number[] = [];

            for (const hit of hits) {
                const parts = hit.id.split(".");
                const onPage = !PRACTICE.test(hit.id);

                for (let depth = 1; depth <= parts.length; depth++) {
                    const id = parts.slice(0, depth).join(".");
                    const total = (totals[id] ??= { count: 0, onPage: false });
                    total.count += hit.count + hit.named;
                    total.onPage ||= onPage;
                }
            }

            for (const [id, { count }] of Object.entries(totals)) {
                const level = PRACTICE.test(id) ? 4 : id.split(".").length;
                widest[level] = Math.max(widest[level] ?? 0, `${levelLabel(id)} (${count})`.length);
            }

            const root = document.documentElement;
            root.toggleAttribute("data-counting", hits.length > 0);

            for (let level = 1; level <= 5; level++) {
                root.style.setProperty(`--count-${level}`, String(widest[level] ?? 0));
            }

            dispatch(matchesTotalled(totals));
        };

        latest.current = hits;

        if (!hits.length) {
            window.clearTimeout(timer.current);
            publish();
        } else {
            timer.current ||= window.setTimeout(publish, PAUSE_MS);
        }
    }, [dispatch, hits]);
}

/** Loaded with the search cards, after the first screen, which is at its limit. */
export function MatchTotals({ hits, found }: { hits: Hit[]; found: Hit[] }) {
    useMatchTotals(hits);
    // All that was found, not only what the menu shows: it shows none while the page is searched.
    useElsewhereCount(found);
    useCurrentBorder();
    return null;
}
