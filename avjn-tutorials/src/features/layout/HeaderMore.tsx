import "./headerMore.css";
import { isPhone } from "../../app/screen";
import { Tag } from "../../components/Tag";
import BookmarkMenu from "../bookmark/BookmarkMenu";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * How much lower the header gets when it closes: --header-row twice, less --header-bar, in App.css. Under a custom
 * density the rows are taller or shorter, so it is measured; CLOSING is the usual, where nothing can be measured.
 */
const CLOSING = 68;
const BAR = 29;

/**
 * On phones the header is one bar at the top of the screen, with its buttons in a second row. The row is open while the
 * page is at its very top and closes once the reader scrolls down. Lower down, a tap on the bar anywhere but the menu
 * button opens it (the title and ▾ fill the rest of it) and the next scroll closes it. The browser's scroll anchoring
 * keeps the text still as the row goes. Wider screens show no ▾, and the class set here does nothing there.
 */
export default function HeaderMore() {
    const button = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(true);
    // Bookmark comes with this script, apart from the first screen's, and joins the header's buttons.
    const [links, setLinks] = useState<Element | null>(null);

    useEffect(() => {
        const header = button.current?.closest("header");

        if (!header) {
            return;
        }

        // For the closed bar's height, which <html> needs too. Set once: the title stays while the page does.
        document.documentElement.classList.toggle("long-header", !!header.querySelector(".long-title"));

        // For a tablet held upright, where the header is pinned whole (headerMore.css): what else is pinned stops
        // under it.
        const height = new ResizeObserver(() =>
            document.documentElement.style.setProperty("--header-tall", `${header.offsetHeight}px`),
        );

        height.observe(header);

        // Where the page was when the row was opened: a scroll away from there closes it. Unknown for a moment after a
        // tap, while the browser moves the page to keep the text still.
        let openedAt: number | null = 0;
        let frame = 0;

        const closed = () => header.classList.contains("header-closed");

        function show(opening: boolean) {
            header!.classList.toggle("header-closed", !opening);
            setOpen(opening);
            cancelAnimationFrame(frame);
            openedAt = null;

            if (opening) {
                frame = requestAnimationFrame(() => {
                    frame = requestAnimationFrame(() => (openedAt = window.scrollY));
                });
            }
        }

        function onScroll() {
            const y = window.scrollY;

            // Back at the very top, the row opens. Not while typing: the keyboard coming up can move the page.
            if (y <= 0 && closed() && isPhone() && !(document.activeElement instanceof HTMLInputElement)) {
                show(true);
            }

            // Going down, the page first scrolls by what closing takes off, so that the text does not jump.
            if (
                !closed() &&
                openedAt !== null &&
                (y > Math.max(header!.offsetHeight - BAR || CLOSING, openedAt + 8) || y < openedAt - 8)
            ) {
                show(false);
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
            } else if (target.closest(".app-header-links > button, .bookmark-open, .bookmark-link")) {
                show(false);
            } else if (target.closest(".bookmark-list button")) {
                // Save and Delete change the line under the buttons: the scroll that keeps the text still is not the
                // reader's, so it must not close the header.
                show(true);
            }
        }

        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        header.addEventListener("click", onClick);

        return () => {
            window.removeEventListener("scroll", onScroll);
            header.removeEventListener("click", onClick);
            cancelAnimationFrame(frame);
            height.disconnect();
            document.documentElement.style.removeProperty("--header-tall");
            header.classList.remove("header-closed");
        };
    }, []);

    return (
        <Tag name="HeaderMore">
            <>
                <button
                    ref={(element) => {
                        button.current = element;
                        setLinks(element?.closest("header")?.querySelector(".app-header-links") ?? null);
                    }}
                    type="button"
                    className="header-more"
                    aria-expanded={open}
                    aria-label="App buttons"
                >
                    {open ? "▴" : "▾"}
                </button>
                {links && createPortal(<BookmarkMenu />, links)}
            </>
        </Tag>
    );
}
