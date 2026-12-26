import "./fontControl.css";
import { type FontOption, resolveWeight, WEIGHT_NAMES, WEIGHT_STEPS } from "../features/settings/fonts";
import { Tag } from "./Tag";
import { type ReactNode, useId } from "react";

interface FontControlProps {
    /** The heading: what the control sizes. */
    title: string;
    /** Shown before the title, such as a level's badge. */
    badge?: ReactNode;
    /** The font the weights are drawn with. */
    font: FontOption;
    weight: number;
    onWeight: (weight: number) => void;
    size: number;
    min: number;
    max: number;
    step: number;
    onSize: (size: number) => void;
    /** Whether its size and weight are the default ones. Left out where there is no default to show. */
    follows?: boolean;
    /** Puts the default size and weight back. */
    onDefault?: () => void;
}

/** The heading's size at 100%. */
const TITLE_EM = 0.88;

/**
 * One font's weight and size under a header that shows them. It holds no settings of its own, so any window can use it: it shows
 * the values it is given and reports what the reader picks.
 */
export function FontControl(props: FontControlProps) {
    const { title, badge, font, weight, onWeight, size, min, max, step, onSize, follows, onDefault } = props;
    const id = useId();
    const shown = resolveWeight(font, weight);
    const look = { fontFamily: font.stack, fontWeight: shown.weight, WebkitTextStrokeWidth: shown.stroke };

    return (
        <Tag name="FontControl">
            <div className="font-control" role="group" aria-label={title}>
                <div className="font-control-head">
                    {badge}
                    {/* The heading is a live sample: it is drawn with the font, weight and size picked below. */}
                    <label
                        className="font-control-title"
                        htmlFor={`${id}-size`}
                        style={{ ...look, fontSize: `${(TITLE_EM * size) / 100}em` }}
                    >
                        {title}
                    </label>
                    {follows !== undefined && (
                        <label className="font-control-follows">
                            <input type="checkbox" checked={follows} disabled={follows} onChange={onDefault} />
                            Same as default
                        </label>
                    )}
                </div>
                <div className="font-control-weight">
                    <select
                        aria-label={`${title} weight`}
                        value={weight}
                        style={look}
                        onChange={(e) => onWeight(Number(e.target.value))}
                    >
                        {WEIGHT_STEPS.map((value) => (
                            // The note is left off the chosen one, which also shows in the closed box.
                            <option key={value} value={value}>
                                {WEIGHT_NAMES[value]}
                                {value !== weight && resolveWeight(font, value).simulated ? " (simulated)" : ""}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="size-control">
                    <button
                        type="button"
                        aria-label={`Smaller ${title.toLowerCase()} size`}
                        disabled={size <= min}
                        onClick={() => onSize(size - step)}
                    >
                        <span aria-hidden="true">A{"\u2212"}</span>
                    </button>
                    <input
                        id={`${id}-size`}
                        type="range"
                        aria-label={`${title} font size`}
                        min={min}
                        max={max}
                        step={step}
                        value={size}
                        aria-valuetext={`${size}%`}
                        onChange={(e) => onSize(Number(e.target.value))}
                    />
                    <button
                        type="button"
                        aria-label={`Larger ${title.toLowerCase()} size`}
                        disabled={size >= max}
                        onClick={() => onSize(size + step)}
                    >
                        <span aria-hidden="true">A+</span>
                    </button>
                    <output htmlFor={`${id}-size`}>{size}%</output>
                </div>
            </div>
        </Tag>
    );
}
