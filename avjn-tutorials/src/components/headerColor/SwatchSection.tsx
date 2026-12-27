import { Tag } from "../Tag";
import { type ReactNode, useEffect, useId, useRef } from "react";

/** What a tapped swatch sets: the whole gradient, or only the color picked among its numbers. */
export type SwatchTarget = "whole" | "selected";

interface SwatchSectionProps {
    /** null for a single color, where there is nothing to choose between. */
    target: SwatchTarget | null;
    onTarget: (target: SwatchTarget) => void;
    children: ReactNode;
}

/**
 * The swatches, as a part of their own. Its title stays right under the sample while they scroll, so that the sample
 * and the color numbers remain at hand.
 */
export function SwatchSection({ target, onTarget, children }: SwatchSectionProps) {
    const head = useRef<HTMLDivElement>(null);
    const name = useId();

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
                    {target && (
                        <div role="radiogroup" aria-label="A swatch sets">
                            {(["whole", "selected"] as const).map((each) => (
                                <label key={each}>
                                    <input type="radio" name={name} checked={target === each} onChange={() => onTarget(each)} />
                                    {each === "whole" ? "Whole" : "Selected"}
                                </label>
                            ))}
                        </div>
                    )}
                </div>
                {children}
            </section>
        </Tag>
    );
}
