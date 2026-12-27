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

/** A group of swatches in a box that closes. */
export function ColorGroup({ name, startOpen = false, className = "head-group", fresh = false, children }: ColorGroupProps) {
    const [open, setOpen] = useState(startOpen);

    return (
        <Tag name="ColorGroup">
            <details className={`description ${className}`} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
                <summary>{name}</summary>
                {(open || !fresh) && children}
            </details>
        </Tag>
    );
}
