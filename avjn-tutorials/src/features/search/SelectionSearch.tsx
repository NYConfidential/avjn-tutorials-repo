import "./selectionSearch.css";
import { Tag } from "../../components/Tag";
import { uiZoom } from "../settings/uiZoom";
import { MIN_LENGTH } from "./matcher";
import { useEffect, useState } from "react";

/** A longer selection is a passage being copied, not something to look up. */
const MAX_LENGTH = 60;

/** Android's Copy / Web search bar stands above a selection, or below it when there is no room above. */
const BAR_ROOM = 90;

interface Chip {
    text: string;
    x: number;
    y: number;
}

function chipFor(selection: Selection | null): Chip | null {
    if (!selection || selection.isCollapsed || !selection.rangeCount) {
        return null;
    }

    const range = selection.getRangeAt(0);
    const node = range.commonAncestorContainer;
    const element = node instanceof Element ? node : node.parentElement;
    const raw = selection.toString().trim();
    const text = raw.replace(/\s+/g, " ");

    if (
        !element?.closest(".app-main, .app-sidebar") ||
        element.closest(".searchbox-top, input, textarea") ||
        raw.includes("\n") ||
        text.length < MIN_LENGTH ||
        text.length > MAX_LENGTH
    ) {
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

    return { text, x: Math.min(Math.max(rect.left + rect.width / 2, 80), window.innerWidth - 80), y };
}

/** "Search in app" beside selected text, on a lesson page or in the contents menu. */
export function SelectionSearch({ onSearch }: { onSearch: (text: string, fromMenu: boolean) => void }) {
    const [chip, setChip] = useState<(Chip & { fromMenu: boolean }) | null>(null);

    useEffect(() => {
        let timer = 0;

        const look = () => {
            const selection = window.getSelection();
            const next = chipFor(selection);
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
    }, []);

    if (!chip) {
        return null;
    }

    return (
        <Tag name="SelectionSearch">
            <button
                type="button"
                className="link-button selection-search"
                style={{ left: chip.x / uiZoom(), top: chip.y / uiZoom() }}
                // Keeps the selection while the chip is pressed.
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => {
                    window.getSelection()?.removeAllRanges();
                    setChip(null);
                    onSearch(chip.text, chip.fromMenu);
                }}
            >
                Search in app
            </button>
        </Tag>
    );
}
