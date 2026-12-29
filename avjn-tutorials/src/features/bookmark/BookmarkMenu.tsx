import "./bookmark.css";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { isStacked } from "../../app/screen";
import { Tag } from "../../components/Tag";
import { menuLeft, nodeSelected } from "../curriculum/curriculumSlice";
import { leaveMenuStep } from "../navigation/history";
import { setBookmark, useBookmark } from "./bookmark";
import { BookmarkLine } from "./BookmarkLine";
import { spotOnScreen } from "./spotOnScreen";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** The header's Bookmark drop-down: Open, Save and Delete Bookmark. */
export default function BookmarkMenu() {
    const dispatch = useAppDispatch();
    const bookmark = useBookmark();
    // The page to keep where no section is at the top of the screen; a module's Quizzes and Interview pages have none.
    const page = useAppSelector(({ curriculum }) => (curriculum.selectedAssessment ? null : curriculum.selectedPageId));
    const [open, setOpen] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    // The line stands under the header's buttons, outside their row.
    const [header, setHeader] = useState<HTMLElement | null>(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        const outside = (event: Event) => {
            if (!root.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        const escape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false);
                root.current?.querySelector("button")?.focus();
            }
        };

        document.addEventListener("pointerdown", outside);
        document.addEventListener("keydown", escape);

        return () => {
            document.removeEventListener("pointerdown", outside);
            document.removeEventListener("keydown", escape);
        };
    }, [open]);

    function pick(action: () => void) {
        setOpen(false);
        action();
    }

    function openBookmark(id: string) {
        leaveMenuStep(id);
        dispatch(nodeSelected(id));

        // On phones the menu would stay in front of the lesson.
        if (isStacked()) {
            dispatch(menuLeft());
        }
    }

    return (
        <Tag name="BookmarkMenu">
            <div
                className="bookmark-menu"
                ref={(element) => {
                    root.current = element;
                    setHeader(element?.closest("header") ?? null);
                }}
            >
                {header && createPortal(<BookmarkLine />, header)}
                <button type="button" className="link-button bookmark-button" aria-expanded={open} onClick={() => setOpen(!open)}>
                    Bookmark
                    <span className="bookmark-arrow" aria-hidden="true" />
                </button>
                {open && (
                    <div className="bookmark-list">
                        <button
                            type="button"
                            className="link-button bookmark-open"
                            disabled={!bookmark}
                            onClick={() => pick(() => openBookmark(bookmark!))}
                        >
                            Open
                        </button>
                        <button
                            type="button"
                            className="link-button"
                            disabled={!page}
                            onClick={() => pick(() => setBookmark(spotOnScreen() ?? page))}
                        >
                            Save
                        </button>
                        <button
                            type="button"
                            className="link-button"
                            disabled={!bookmark}
                            onClick={() => pick(() => setBookmark(null))}
                        >
                            Delete Bookmark
                        </button>
                    </div>
                )}
            </div>
        </Tag>
    );
}
