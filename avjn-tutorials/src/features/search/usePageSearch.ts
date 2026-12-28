import { useAppDispatch, useAppSelector, useAppStore } from "../../app/hooks";
import { SEARCH_STEP } from "../../app/screen";
import { nodeInView } from "../curriculum/curriculumSlice";
import { anchorElementId } from "../outline/deepLinks";
import { keepFound, releaseFound } from "./keepFound";
import { buildMatcher } from "./matcher";
import { findInPage, inLookIn } from "./pageMatches";
import { nothingPicked, startReached } from "./searchSlice";
import { showInMenu, showMatch } from "./showMatch";
import { useEffect, useMemo, useRef, useState } from "react";

/** How long typing has to pause before the page follows it. */
const TYPING_MS = 200;

const HIT = "page-hit";
const CURRENT = "page-current";

/** What the reader does to take the page over, after which it isn't moved to a match by itself. */
const TAKEN_OVER = ["pointerdown", "touchstart", "wheel", "keydown", "input"];

/** The first match of an item on the page, or of the page itself under its breadcrumbs. */
function firstOf(ranges: Range[], item: string | null): number {
    const target = item ? document.getElementById(anchorElementId(item)) : null;

    return ranges.findIndex((range) =>
        target ? target.contains(range.startContainer) : !range.startContainer.parentElement?.closest(".breadcrumb"),
    );
}

/** The matches of what is typed in the open page, highlighted, with the one Previous and Next have reached. */
export function usePageSearch() {
    const typed = useAppSelector((state) => state.search.query);
    const options = useAppSelector((state) => state.search.options);
    const dispatch = useAppDispatch();
    const store = useAppStore();
    const reached = useRef<Range>(undefined);
    const start = useAppSelector((state) => state.search.start);
    const page = useAppSelector((state) => state.curriculum.selectedPageId);
    const assessment = useAppSelector((state) => state.curriculum.selectedAssessment);
    // Set from a page's opening until the reader takes it over: the item on it whose first match is wanted.
    const arrival = useRef<{ item: string | null }>(null);
    const [query, setQuery] = useState(typed);
    const [found, setFound] = useState<{ ranges: Range[]; index: number; moves: number }>({ ranges: [], index: 0, moves: 0 });

    useEffect(() => {
        const timer = window.setTimeout(() => setQuery(typed), typed.trim() ? TYPING_MS : 0);
        return () => window.clearTimeout(timer);
    }, [typed]);

    const { matcher, error } = useMemo(() => {
        try {
            return { matcher: nothingPicked(options) ? null : buildMatcher(query, options), error: null };
        } catch {
            return { matcher: null, error: "That isn't a valid regular expression yet." };
        }
    }, [query, options]);

    useEffect(() => {
        arrival.current = { item: null };
        const takeOver = () => (arrival.current = null);
        TAKEN_OVER.forEach((type) => window.addEventListener(type, takeOver, true));
        return () => TAKEN_OVER.forEach((type) => window.removeEventListener(type, takeOver, true));
    }, [page, assessment]);

    useEffect(() => {
        const main = document.querySelector(".app-main");

        if (!main) {
            return;
        }

        const look = () => (matcher ? findInPage(main, matcher, (element) => inLookIn(element, options)) : []);

        let timer = window.setTimeout(() => {
            setFound((at) => ({ ranges: look(), index: 0, moves: at.moves + 1 }));
        }, 0);

        // Another page, or a box that opens or closes, is searched again without moving the reader.
        const observer = new MutationObserver((records) => {
            if (records.every((record) => (record.target as Element).parentElement?.closest(".page-search"))) {
                return;
            }

            window.clearTimeout(timer);
            timer = window.setTimeout(() => {
                const ranges = look();
                setFound((at) => {
                    // A page still filling in after it opened, as when its code is coloured or its types arrive, is
                    // taken to its first match again.
                    const first = arrival.current ? firstOf(ranges, arrival.current.item) : -1;

                    if (first >= 0) {
                        const was = at.ranges[at.index];

                        const moved =
                            was?.startContainer !== ranges[first].startContainer || was.startOffset !== ranges[first].startOffset;

                        return { ranges, index: first, moves: moved ? at.moves + 1 : at.moves };
                    }

                    // The current match stays current when others come or go above it, as when a type closes.
                    const held = at.ranges[at.index];

                    const same = ranges.findIndex(
                        (range) => range.startContainer === held?.startContainer && range.startOffset === held.startOffset,
                    );

                    return { ...at, ranges, index: same >= 0 ? same : Math.min(at.index, Math.max(0, ranges.length - 1)) };
                });
            }, TYPING_MS);
        });

        observer.observe(main, { childList: true, subtree: true, characterData: true, attributeFilter: ["hidden", "open"] });

        return () => {
            window.clearTimeout(timer);
            observer.disconnect();
        };
    }, [matcher, options]);

    // After a tap on a result in the menu, go to the first match in what was tapped, once its page is here.
    useEffect(() => {
        if (!start || !found.ranges[0]?.startContainer.isConnected) {
            return;
        }

        const target = start === page ? null : document.getElementById(anchorElementId(start));

        if (start !== page && !target) {
            return;
        }

        const timer = window.setTimeout(() => {
            const item = start === page ? null : start;
            const inside = firstOf(found.ranges, item);

            if (arrival.current) {
                arrival.current = { item };
            }

            // With none inside, the page stays at the item, and ‹ and › go on from what follows it.
            const after = found.ranges.findIndex(
                (range) => target && target.compareDocumentPosition(range.startContainer) & Node.DOCUMENT_POSITION_FOLLOWING,
            );

            setFound((at) => ({
                ...at,
                index: Math.max(0, inside >= 0 ? inside : after),
                moves: inside >= 0 ? at.moves + 1 : at.moves,
            }));
            dispatch(startReached());
        }, TYPING_MS);

        return () => window.clearTimeout(timer);
    }, [dispatch, start, page, found.ranges]);

    // A browser without custom highlights still counts the matches and scrolls to them.
    useEffect(() => {
        const current = found.ranges[found.index];
        reached.current = current;

        if (CSS.highlights && current) {
            CSS.highlights.set(HIT, new Highlight(...found.ranges));
            const top = new Highlight(current);
            top.priority = 1;
            CSS.highlights.set(CURRENT, top);
        }

        return () => {
            CSS.highlights?.delete(HIT);
            CSS.highlights?.delete(CURRENT);
        };
    }, [found]);

    // Closing the search leaves the reader at the match they had reached. This stands below the highlights' effect, so
    // that on closing theirs are cleared first.
    useEffect(() => {
        releaseFound();
        return () => {
            if (!store.getState().search.open && reached.current) {
                keepFound(reached.current);
            }
        };
    }, [store]);

    useEffect(() => {
        const current = found.ranges[found.index];

        // A page opened at an item waits for its first match there.
        if (!current || start) {
            return;
        }

        // The menu marks the row holding the match, and the scroll that follows leaves that mark be.
        const element = current.startContainer.parentElement;
        const id = element?.closest(".node[id], .subsection[id]")?.id ?? page;
        window.dispatchEvent(new Event(SEARCH_STEP));
        showMatch(current);
        if (id) {
            dispatch(nodeInView(id));
        }

        // A moment for the menu to open the path to the row.
        const timer = window.setTimeout(() => id && showInMenu(id), TYPING_MS);
        return () => window.clearTimeout(timer);
        // Only a new search or a step moves the page, not a fresh look at the same matches.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [found.moves]);

    function step(by: 1 | -1) {
        setFound((at) =>
            at.ranges.length ? { ...at, index: (at.index + by + at.ranges.length) % at.ranges.length, moves: at.moves + 1 } : at,
        );
    }

    function jump(to: "first" | "last") {
        setFound((at) =>
            at.ranges.length ? { ...at, index: to === "first" ? 0 : at.ranges.length - 1, moves: at.moves + 1 } : at,
        );
    }

    return { active: matcher !== null, count: found.ranges.length, index: found.index, step, jump, error };
}
