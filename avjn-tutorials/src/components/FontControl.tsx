import "./fontControl.css";
import { type FontOption, resolveWeight, WEIGHT_NAMES, WEIGHT_STEPS } from "../features/settings/fonts";
import { Tag } from "./Tag";
import { type ReactNode, useId } from "react";

interface FontControlProps {
    /** The bold heading: what the control sizes. */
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
    /**
     * Whether it still has the Application's own size and weight. It is only shown, never clicked. Left out where there
     * is nothing to follow.
     */
    follows?: boolean;
}

/**
 * One font's weight and size under a bold header. It holds no settings of its own, so any window can use it: it shows
 * the values it is given and reports what the reader picks.
 */
export function FontControl(props: FontControlProps) {
    const { title, badge, font, weight, onWeight, size, min, max, step, onSize, follows } = props;
    const id = useId();
    const shown = resolveWeight(font, weight);

    return (
        <Tag name="FontControl">
            <div className="font-control" role="group" aria-label={title}>
                <div className="font-control-head">
                    {badge}
                    <label className="font-control-title" htmlFor={`${id}-size`}>
                        {title}
                    </label>
                    {follows !== undefined && (
                        <label className="font-control-follows">
                            <input type="checkbox" checked={follows} disabled />
                            Same as Application
                        </label>
                    )}
                </div>
                <div className="font-control-weight">
                    <select
                        aria-label={`${title} weight`}
                        value={weight}
                        style={{ fontFamily: font.stack, fontWeight: shown.weight, WebkitTextStrokeWidth: shown.stroke }}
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
