import { Tag } from "../Tag";
import { createContext, type ReactNode, useContext, useEffect, useId, useRef, useState } from "react";

interface ColorGroupProps {
    name: string;
    /** Whether it starts open: the group that holds what is in use. After that it opens and closes by hand alone. */
    startOpen?: boolean;
    className?: string;
    /** Makes what is inside anew at each opening, so that the groups in it start by what is in use then. */
    fresh?: boolean;
    /** Controls that stay under the title while the swatches scroll. */
    tools?: ReactNode;
    /** Whether opening it always brings its title up, so that all inside fits under it. */
    toTop?: boolean;
    children: ReactNode;
}

/** Boxes of one name open one at a time: this is the name of those at the level being drawn. */
const Level = createContext("theme-color");

/** Where a box's title is held: under the sample and the color buttons. */
function heldAt(view: Element) {
    return [".head-previews", ".head-swatches-title"].reduce(
        (sum, part) => sum + (view.querySelector<HTMLElement>(part)?.offsetHeight ?? 0),
        view.getBoundingClientRect().top,
    );
}

/**
 * Once the box has opened: brings its title up, under the sample and the color buttons, if it stands low, or if the box
 * closing above it has carried it out of sight.
 */
function reveal(title: HTMLElement, always: boolean) {
    const view = title.closest(".dialog-body");

    requestAnimationFrame(() => {
        if (!view) {
            return;
        }

        // The box, not its title, which is held in place while the box is scrolled through.
        const from = title.parentElement!.getBoundingClientRect().top - heldAt(view);
        const low = title.getBoundingClientRect().bottom > view.getBoundingClientRect().top + view.clientHeight * 0.6;

        if (always || low || from < 0) {
            view.scrollBy({ top: from - 4 });
        }
    });
}

/**
 * Closing a box by its held title: goes back to where the box begins, so that its title stays under the finger. In a
 * list, a little lower: the list's own title is held again once no group in it is open.
 */
function settle(title: HTMLElement) {
    const box = title.parentElement!;
    const view = title.closest(".dialog-body");

    if (view) {
        const list = box.parentElement?.closest("details")?.querySelector("summary");
        const by = box.getBoundingClientRect().top - heldAt(view) - (list?.offsetHeight ?? 0);

        if (by < 0) {
            view.scrollBy({ top: by });
        }
    }
}

/** A group of swatches in a box that closes. */
export function ColorGroup({
    name,
    startOpen = false,
    className = "head-group",
    fresh = false,
    tools,
    toTop = false,
    children,
}: ColorGroupProps) {
    const [open, setOpen] = useState(startOpen);
    const title = useRef<HTMLElement>(null);
    const pinned = tools !== undefined;
    const level = useContext(Level);
    const inside = useId();

    // The controls are held right under the title, whatever its height.
    useEffect(() => {
        const summary = title.current;
        if (!pinned || !summary) {
            return;
        }

        const observer = new ResizeObserver(() => {
            summary.parentElement!.style.setProperty("--title-held", `${summary.offsetHeight}px`);
        });

        observer.observe(summary);
        return () => observer.disconnect();
    }, [pinned]);

    return (
        <Tag name="ColorGroup">
            <details
                className={`description ${className}`}
                name={level}
                open={open}
                onToggle={(e) => setOpen(e.currentTarget.open)}
            >
                {/* Opened by hand near the bottom, it moves up so that what is inside is seen. */}
                <summary ref={title} onClick={(e) => (open ? settle(e.currentTarget) : reveal(e.currentTarget, toTop))}>
                    {name}
                </summary>
                {pinned && <div className="head-picked">{tools}</div>}
                <Level value={inside}>{(open || !fresh) && children}</Level>
            </details>
        </Tag>
    );
}
