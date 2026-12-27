import { Tag } from "../Tag";
import { type ReactNode, useEffect, useRef } from "react";

interface SwatchSectionProps {
    /** Adds and removes a gradient color, above the color buttons. */
    tools: ReactNode;
    /** The gradient's color buttons; none for a single color. */
    buttons: ReactNode;
    children: ReactNode;
}

/**
 * The swatches, as a part of their own. Its color buttons stay right under the sample while the swatches
 * scroll, and under them the titles of the open boxes, so that the sample and the color being picked remain at hand.
 */
export function SwatchSection({ tools, buttons, children }: SwatchSectionProps) {
    const head = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const title = head.current;
        const sample = title?.closest(".dialog-body")?.querySelector<HTMLElement>(".head-previews");
        if (!title || !sample) {
            return;
        }

        // Where the open boxes' titles are held: under the sample and the color buttons, and a box inside a list under
        // that list's title too. Every box title is of one height.
        const observer = new ResizeObserver(() => {
            const section = title.parentElement!;
            title.style.top = `${sample.offsetHeight}px`;
            section.style.setProperty("--head-held", `${sample.offsetHeight + title.offsetHeight}px`);
            section.style.setProperty("--head-title", `${section.querySelector("summary")?.offsetHeight ?? 0}px`);
        });

        observer.observe(sample);
        observer.observe(title);
        return () => observer.disconnect();
    }, []);

    return (
        <Tag name="SwatchSection">
            <section className="head-swatches" aria-label="Swatches">
                <div ref={head} className="head-swatches-title">
                    {tools}
                    {buttons}
                </div>
                {children}
            </section>
        </Tag>
    );
}
