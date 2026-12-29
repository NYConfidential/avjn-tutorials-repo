import "./selectionSearch.css";
import { useAppSelector } from "../../app/hooks";
import { uiZoom } from "../../app/uiZoom";
import { Tag } from "../../components/Tag";
import { setBookmark } from "../bookmark/bookmark";
import { bookmarkPath } from "../bookmark/bookmarkPath";
import { MIN_LENGTH } from "./matcher";
import { useEffect, useState } from "react";

/** A longer selection is a passage being copied, not something to look up. */
const MAX_LENGTH = 60;

/** Android's Copy / Web search bar stands above a selection, or below it when there is no room above. */
const BAR_ROOM = 90;

interface Chip {
    /** What "Search in App" would look up, or null where the selection is nothing to search for. */
    text: string | null;
    /** The lesson's section, subsection or page holding the selection, or null in the contents menu. */
    spot: string | null;
    x: number;
    y: number;
}

function chipFor(selection: Selection | null, pageId: string | null): Chip | null {
    if (!selection || selection.isCollapsed || !selection.rangeCount) {
        return null;
    }

    const range = selection.getRangeAt(0);
    const node = range.commonAncestorContainer;
    const element = node instanceof Element ? node : node.parentElement;
    const raw = selection.toString().trim();
    const words = raw.replace(/\s+/g, " ");

    if (!raw || !element?.closest(".app-main, .app-sidebar") || element.closest(".searchbox-top, input, textarea")) {
        return null;
    }

    const text = !raw.includes("\n") && words.length >= MIN_LENGTH && words.length <= MAX_LENGTH ? words : null;
    const spot = pageId && element.closest(".app-main") ? (element.closest(".subsection[id], .node[id]")?.id ?? pageId) : null;

    if (!text && !spot) {
        return null;
    }

    const rect = range.getBoundingClientRect();
    let y = rect.bottom + 6;

    // On a touch screen it stays clear of the selection's handles and of Android's own bar.
    if (window.matchMedia("(pointer: coarse)").matches) {
        y = rect.bottom + (rect.top < BAR_ROOM ? 100 : 40);

        if (y > window.innerHeight - 50) {
            y = rect.top - BAR_ROOM - 20;
        }
    }

    // Two buttons take the screen's middle on a phone; one stands under the selection.
    const margin = text && spot ? Math.min(150, window.innerWidth / 2) : 80;
    return { text, spot, x: Math.min(Math.max(rect.left + rect.width / 2, margin), window.innerWidth - margin), y };
}

/** How long "Bookmarked …" stays. */
const NOTE_MS = 2000;

/** "Search in App" and "Bookmark Subsection" beside selected text; the contents menu has the search alone. */
export function SelectionSearch({ onSearch }: { onSearch: (text: string, fromMenu: boolean) => void }) {
    // The lesson page showing, or null where there is nothing to bookmark.
    const pageId = useAppSelector(({ curriculum }) => (curriculum.selectedAssessment ? null : curriculum.selectedPageId));
    const [chip, setChip] = useState<(Chip & { fromMenu: boolean }) | null>(null);
    const [note, setNote] = useState("");

    useEffect(() => {
        if (!note) {
            return;
        }

        const timer = window.setTimeout(() => setNote(""), NOTE_MS);
        return () => window.clearTimeout(timer);
    }, [note]);

    useEffect(() => {
        let timer = 0;

        const look = () => {
            const selection = window.getSelection();
            const next = chipFor(selection, pageId);
            const fromMenu = !!selection?.anchorNode?.parentElement?.closest(".app-sidebar");
            setChip(next && { ...next, fromMenu });
        };

        // Waits for the selection to settle, and lets a tap on the chip land before a cleared selection hides it.
        const later = () => {
            window.clearTimeout(timer);
            timer = window.setTimeout(look, 250);
        };

        document.addEventListener("selectionchange", later);
        window.addEventListener("scroll", later, true);

        return () => {
            window.clearTimeout(timer);
            document.removeEventListener("selectionchange", later);
            window.removeEventListener("scroll", later, true);
        };
    }, [pageId]);

    function done() {
        window.getSelection()?.removeAllRanges();
        setChip(null);
    }

    return (
        <Tag name="SelectionSearch">
            <>
                {chip && (
                    <div className="selection-chips" style={{ left: chip.x / uiZoom(), top: chip.y / uiZoom() }}>
                        {chip.text && (
                            <button
                                type="button"
                                className="link-button selection-search"
                                // Keeps the selection while the chip is pressed.
                                onPointerDown={(event) => event.preventDefault()}
                                onClick={() => {
                                    done();
                                    onSearch(chip.text!, chip.fromMenu);
                                }}
                            >
                                Search in App
                            </button>
                        )}
                        {chip.spot && (
                            <button
                                type="button"
                                className="link-button selection-search"
                                onPointerDown={(event) => event.preventDefault()}
                                onClick={() => {
                                    done();
                                    setBookmark(chip.spot);
                                    setNote(`Bookmarked ${bookmarkPath(chip.spot!)}`);
                                }}
                            >
                                Bookmark Subsection
                            </button>
                        )}
                    </div>
                )}
                {note && (
                    <p className="selection-note" role="status">
                        {note}
                    </p>
                )}
            </>
        </Tag>
    );
}
