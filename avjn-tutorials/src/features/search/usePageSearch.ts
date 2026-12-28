import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { pageScrolls } from "../../app/screen";
import { uiZoom } from "../../app/uiZoom";
import { anchorElementId } from "../outline/deepLinks";
import { buildMatcher } from "./matcher";
import { findInPage, inLookIn } from "./pageMatches";
import { nothingPicked, startReached } from "./searchSlice";
import { useEffect, useMemo, useState } from "react";

/** How long typing has to pause before the page follows it. */
const TYPING_MS = 200;

const HIT = "page-hit";
const CURRENT = "page-current";

/** Brings a match into view, under the pinned search box. */
function show(range: Range) {
    const main = document.querySelector(".app-main");
    const box = document.querySelector(".page-search .searchbox-top");

    if (!main || !box) {
        return;
    }

    const at = range.getBoundingClientRect();
    const top = box.getBoundingClientRect().bottom;
    const bottom = window.visualViewport?.height ?? window.innerHeight;

    if (at.top >= top && at.bottom <= bottom - 20) {
        return;
    }

    const delta = (at.top - top - 30) / uiZoom();

    // On phones the whole page scrolls rather than the lesson pane.
    if (pageScrolls(main)) {
        window.scrollBy({ top: delta });
    } else {
        main.scrollBy({ top: delta });
    }
}

/** The matches of what is typed in the open page, highlighted, with the one Previous and Next have reached. */
export function usePageSearch() {
    const typed = useAppSelector((state) => state.search.query);
    const options = useAppSelector((state) => state.search.options);
    const dispatch = useAppDispatch();
    const start = useAppSelector((state) => state.search.start);
    const page = useAppSelector((state) => state.curriculum.selectedPageId);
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
                setFound((at) => ({ ...at, ranges, index: Math.min(at.index, Math.max(0, ranges.length - 1)) }));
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
            // For the page itself, the first match under the breadcrumbs.
            const inside = found.ranges.findIndex((range) =>
                target ? target.contains(range.startContainer) : !range.startContainer.parentElement?.closest(".breadcrumb"),
            );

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

    useEffect(() => {
        const current = found.ranges[found.index];

        // A page opened at an item waits for its first match there.
        if (current && !start) {
            show(current);
        }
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
