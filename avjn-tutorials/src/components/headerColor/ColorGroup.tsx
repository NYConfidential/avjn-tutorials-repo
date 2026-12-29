import { Tag } from "../Tag";
import { type ReactNode, useEffect, useRef, useState } from "react";

interface ColorGroupProps {
    name: string;
    /** Whether it starts open: the group that holds what is in use. After that it opens and closes by hand alone. */
    startOpen?: boolean;
    className?: string;
    /** Makes what is inside anew at each opening, so that the groups in it start by what is in use then. */
    fresh?: boolean;
    /** The pick in use, as a background: shown as a wide strip that stays under the title while the swatches scroll. */
    picked?: string;
    /** Controls held with the strip. */
    tools?: ReactNode;
    /** Whether opening it always brings its title up, so that all inside fits under it. */
    toTop?: boolean;
    children: ReactNode;
}

/** Where a box's title is held: under the sample and the color buttons. */
function heldAt(view: Element) {
    return [".head-previews", ".head-swatches-title"].reduce(
        (sum, part) => sum + (view.querySelector<HTMLElement>(part)?.offsetHeight ?? 0),
        view.getBoundingClientRect().top,
    );
}

/** Once the box has opened: brings its title up, under the sample and the color buttons, if it stands low. */
function reveal(title: HTMLElement, always: boolean) {
    const view = title.closest(".dialog-body");

    requestAnimationFrame(() => {
        const low = () => title.getBoundingClientRect().bottom > view!.getBoundingClientRect().top + view!.clientHeight * 0.6;

        if (view && (always || low())) {
            view.scrollBy({ top: title.getBoundingClientRect().top - heldAt(view) - 4 });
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
    picked,
    tools,
    toTop = false,
    children,
}: ColorGroupProps) {
    const [open, setOpen] = useState(startOpen);
    const title = useRef<HTMLElement>(null);
    const pinned = picked !== undefined;

    // The strip is held right under the title, whatever its height.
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
            <details className={`description ${className}`} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
                {/* Opened by hand near the bottom, it moves up so that what is inside is seen. */}
                <summary ref={title} onClick={(e) => (open ? settle(e.currentTarget) : reveal(e.currentTarget, toTop))}>
                    {name}
                </summary>
                {pinned && (
                    <div className="head-picked">
                        <span role="img" aria-label="Your pick" style={{ background: picked }} />
                        {tools}
                    </div>
                )}
                {(open || !fresh) && children}
            </details>
        </Tag>
    );
}
