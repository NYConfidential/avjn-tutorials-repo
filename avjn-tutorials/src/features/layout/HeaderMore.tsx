import { isPhone } from "../../app/screen";
import { Tag } from "../../components/Tag";
import { useEffect, useRef, useState } from "react";

/** The height of the header's one row, as --header-row in App.css. */
const ROW = 48;

/**
 * On phones the header is one bar at the top of the screen, with its buttons in a second row. The row is open at the
 * top of a page and closes once the reader scrolls down into the text; ▾ or the title opens and closes it. Scrolling
 * back up leaves it closed until the very top, so nothing moves under the reader. Wider screens show no ▾, and the
 * classes set here do nothing there.
 */
export default function HeaderMore() {
    const button = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(true);

    useEffect(() => {
        const header = button.current?.closest("header");

        if (!header) {
            return;
        }

        // Where the page was when the row was opened: scrolling further down from there closes it.
        let openedAt = 0;

        const closed = () => header.classList.contains("header-closed");

        function show(opening: boolean) {
            openedAt = window.scrollY;
            // Closed further down the page, the header keeps its height in the page, so that the text stays still.
            header!.classList.toggle("header-spaced", !opening && window.scrollY >= ROW);
            header!.classList.toggle("header-closed", !opening);
            setOpen(opening);
        }

        function onScroll() {
            const y = window.scrollY;

            if (!closed() && y > Math.max(ROW, openedAt + 8)) {
                show(false);
            } else if (y <= 0 && closed() && !(document.activeElement instanceof HTMLInputElement)) {
                show(true);
            } else if (!closed()) {
                openedAt = Math.min(openedAt, y);
            }
        }

        // Heard here before the buttons' own handlers, which then measure the page with the row already closed.
        function onClick(event: MouseEvent) {
            const target = event.target as Element;

            if (!isPhone()) {
                return;
            }

            if (target.closest(".app-title, .header-more")) {
                // The title's own handler, which goes back to the top, is for wider screens.
                event.stopPropagation();
                show(closed());
            } else if (target.closest(".app-header-links > button")) {
                show(false);
            }
        }

        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        header.addEventListener("click", onClick);

        return () => {
            window.removeEventListener("scroll", onScroll);
            header.removeEventListener("click", onClick);
            header.classList.remove("header-closed", "header-spaced");
        };
    }, []);

    return (
        <Tag name="HeaderMore">
            <button ref={button} type="button" className="header-more" aria-expanded={open} aria-label="App buttons">
                {open ? "▴" : "▾"}
            </button>
        </Tag>
    );
}
