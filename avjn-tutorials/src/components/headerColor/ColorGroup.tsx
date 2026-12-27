import { Tag } from "../Tag";
import { type ReactNode, useState } from "react";

interface ColorGroupProps {
    name: string;
    /** Whether it starts open: the group that holds what is in use. After that it opens and closes by hand alone. */
    startOpen?: boolean;
    className?: string;
    /** Makes what is inside anew at each opening, so that the groups in it start by what is in use then. */
    fresh?: boolean;
    children: ReactNode;
}

/** Once the box has opened: brings its title up, under the sample and the color buttons, if it stands low. */
function reveal(title: HTMLElement) {
    const view = title.closest(".dialog-body");
    requestAnimationFrame(() => {
        if (view && title.getBoundingClientRect().bottom > view.getBoundingClientRect().top + view.clientHeight * 0.6) {
            // And under the title of the list it is in, which is held there too.
            const list = title.parentElement?.parentElement?.closest("details")?.querySelector("summary");

            const held = [
                view.querySelector<HTMLElement>(".head-previews"),
                view.querySelector<HTMLElement>(".head-swatches-title"),
                list,
            ].reduce((sum, part) => sum + (part?.offsetHeight ?? 0), 0);

            view.scrollBy({ top: title.getBoundingClientRect().top - view.getBoundingClientRect().top - held - 4 });
        }
    });
}

/** Closing a box by its held title: goes back to where the box begins, so that its title stays under the finger. */
function settle(title: HTMLElement) {
    const by = title.parentElement!.getBoundingClientRect().top - title.getBoundingClientRect().top;
    if (by < 0) {
        title.closest(".dialog-body")?.scrollBy({ top: by });
    }
}

/** A group of swatches in a box that closes. */
export function ColorGroup({ name, startOpen = false, className = "head-group", fresh = false, children }: ColorGroupProps) {
    const [open, setOpen] = useState(startOpen);

    return (
        <Tag name="ColorGroup">
            <details className={`description ${className}`} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
                {/* Opened by hand near the bottom, it moves up so that what is inside is seen. */}
                <summary onClick={(e) => (open ? settle : reveal)(e.currentTarget)}>{name}</summary>
                {(open || !fresh) && children}
            </details>
        </Tag>
    );
}
