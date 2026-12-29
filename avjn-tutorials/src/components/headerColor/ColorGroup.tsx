import { Tag } from "../Tag";
import { createContext, type ReactNode, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

interface ColorGroupProps {
    name: string;
    /** Whether it starts open: the group that holds what is in use, unless the box around it has been closed since. */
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

/**
 * The level a box is drawn at. Boxes of one name open one at a time. A closed box closes every box inside it, and once
 * it has been closed none of them opens by itself again.
 */
const Level = createContext({ name: "theme-color", shown: true, auto: true });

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
    const level = useContext(Level);
    const [open, setOpen] = useState(startOpen && level.auto);
    const [closed, setClosed] = useState(!open);
    const title = useRef<HTMLElement>(null);
    const [atStart] = useState(open);

    // A box that takes another's place, as the gradients do when a color is added, was still inside its level with the
    // old one, so the browser closed it: it opens again, unless a box of its level is open by now.
    useLayoutEffect(() => {
        const box = title.current!.parentElement as HTMLDetailsElement;

        if (atStart && !box.ownerDocument.querySelector(`details[name="${level.name}"][open]`)) {
            box.open = true;
        }
    }, [atStart, level.name]);
    const pinned = tools !== undefined;
    const inside = useId();

    if (open && !level.shown) {
        setOpen(false);
    }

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
                name={level.name}
                open={open}
                onToggle={(e) => {
                    const now = e.currentTarget.open;
                    setOpen(now);
                    if (!now) {
                        setClosed(true);
                    }
                }}
            >
                {/* Opened by hand near the bottom, it moves up so that what is inside is seen. */}
                <summary ref={title} onClick={(e) => (open ? settle(e.currentTarget) : reveal(e.currentTarget, toTop))}>
                    {name}
                </summary>
                <Level value={{ name: inside, shown: open, auto: open && !closed }}>
                    {pinned ? (
                        // The sliders and what they move, as one box: a phone draws a line round it.
                        <div className="head-box">
                            <div className="head-picked">{tools}</div>
                            {(open || !fresh) && children}
                        </div>
                    ) : (
                        (open || !fresh) && children
                    )}
                </Level>
            </details>
        </Tag>
    );
}
