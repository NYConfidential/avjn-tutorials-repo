import { Tag } from "../Tag";
import { type ReactNode, useEffect, useRef } from "react";

interface SwatchSectionProps {
    /** Adds and removes a gradient color, beside the title. */
    tools: ReactNode;
    /** The gradient's color buttons; none for a single color. */
    buttons: ReactNode;
    children: ReactNode;
}

/**
 * The swatches, as a part of their own. Its title and the color buttons stay right under the sample while the swatches
 * scroll, so that the sample and the color being picked remain at hand.
 */
export function SwatchSection({ tools, buttons, children }: SwatchSectionProps) {
    const head = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const title = head.current;
        const sample = title?.closest(".dialog-body")?.querySelector<HTMLElement>(".head-previews");
        if (!title || !sample) {
            return;
        }
        const observer = new ResizeObserver(() => (title.style.top = `${sample.offsetHeight}px`));
        observer.observe(sample);
        return () => observer.disconnect();
    }, []);

    return (
        <Tag name="SwatchSection">
            <section className="head-swatches" aria-label="Swatches">
                <div ref={head} className="head-swatches-title">
                    <h3>Swatches</h3>
                    {tools}
                    {buttons}
                </div>
                {children}
            </section>
        </Tag>
    );
}
