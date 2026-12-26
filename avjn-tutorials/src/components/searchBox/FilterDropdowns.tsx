import { type ReactNode, useEffect, useId, useRef, useState } from "react";

export interface Filter {
    name: string;
    /** What the closed button says. */
    summary: string;
    /** What is ticked, listed under the button. */
    picked: string[];
    /** The drop-down's choices: FilterChoice and FilterGroup. */
    children: ReactNode;
}

/** Drop-downs side by side, each with what is picked listed under it. One is open at a time. */
export function FilterDropdowns({ filters }: { filters: Filter[] }) {
    const [open, setOpen] = useState<string | null>(null);
    const root = useRef<HTMLDivElement>(null);
    const id = useId();
    const shown = filters.find((filter) => filter.name === open);

    useEffect(() => {
        if (open === null) {
            return;
        }

        const outside = (e: PointerEvent) => {
            if (!root.current?.contains(e.target as Node)) {
                setOpen(null);
            }
        };

        const escape = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setOpen(null);
            }
        };

        document.addEventListener("pointerdown", outside);
        document.addEventListener("keydown", escape);

        return () => {
            document.removeEventListener("pointerdown", outside);
            document.removeEventListener("keydown", escape);
        };
    }, [open]);

    return (
        <div className="searchbox-filters" ref={root}>
            <div className="searchbox-drops">
                {filters.map((filter) => (
                    <div key={filter.name} className="searchbox-filter">
                        <span className="searchbox-legend">{filter.name}</span>
                        <button
                            type="button"
                            className="searchbox-drop"
                            aria-label={`${filter.name}: ${filter.summary}`}
                            aria-expanded={open === filter.name}
                            aria-controls={open === filter.name ? id : undefined}
                            onClick={() => setOpen(open === filter.name ? null : filter.name)}
                        >
                            {filter.summary}
                        </button>
                    </div>
                ))}
                {shown && (
                    <div className="searchbox-menu" id={id} role="group" aria-label={shown.name}>
                        {shown.children}
                    </div>
                )}
            </div>
            <div className="searchbox-picked">
                {filters.map((filter) => (
                    <ul key={filter.name} aria-label={`Selected: ${filter.name}`}>
                        {filter.picked.map((name) => (
                            <li key={name}>{name}</li>
                        ))}
                    </ul>
                ))}
            </div>
        </div>
    );
}
