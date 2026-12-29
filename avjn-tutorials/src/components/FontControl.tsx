import "./fontControl.css";
import { type FontOption, resolveWeight, WEIGHT_NAMES, WEIGHT_STEPS } from "../features/settings/fonts";
import { StepSlider } from "./StepSlider";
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
    /** The default size, marked on the slider. 100% where not given. */
    usualSize?: number;
    /** A second slider, for the badge's size apart from the text's. */
    badgeSize?: { value: number; onChange: (size: number) => void; sign: string };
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
    const { badgeSize, usualSize = 100 } = props;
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
                <StepSlider
                    id={`${id}-size`}
                    label={`${title} font size`}
                    min={min}
                    max={max}
                    step={step}
                    value={size}
                    onChange={onSize}
                    usual={usualSize}
                    // As the "Same as default" box does, where there is one: the weight goes back too.
                    onReset={follows === undefined ? undefined : () => follows || onDefault?.()}
                    lessLabel={`Smaller ${title.toLowerCase()} size`}
                    moreLabel={`Larger ${title.toLowerCase()} size`}
                    less={"A\u2212"}
                    more="A+"
                    shown={`${size}%`}
                />
                {badgeSize && (
                    <StepSlider
                        id={`${id}-badge`}
                        label={`${title} badge size`}
                        min={min}
                        max={max}
                        step={step}
                        value={badgeSize.value}
                        onChange={badgeSize.onChange}
                        usual={100}
                        lessLabel={`Smaller ${title.toLowerCase()} badge size`}
                        moreLabel={`Larger ${title.toLowerCase()} badge size`}
                        less={<span className="badge-sign">{`${badgeSize.sign}\u2212`}</span>}
                        more={<span className="badge-sign">{`${badgeSize.sign}+`}</span>}
                        shown={`${badgeSize.value}%`}
                    />
                )}
            </div>
        </Tag>
    );
}
