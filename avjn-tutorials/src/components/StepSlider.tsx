import type { ReactNode } from "react";

interface Props {
    id: string;
    /** Names the slider where no <label> does. */
    label?: string;
    min: number;
    max: number;
    step: number;
    value: number;
    onChange: (value: number) => void;
    /** What the two buttons are called and show. */
    lessLabel: string;
    moreLabel: string;
    less?: ReactNode;
    more?: ReactNode;
    /** The value as written after the slider. */
    shown: string;
    /** The value as a screen reader says it, when that is more than what is written. */
    valueText?: string;
}

/** A slider with a button at each end that moves it one step, and its value written after it. */
export function StepSlider(props: Props) {
    const { id, label, min, max, step, value, onChange, lessLabel, moreLabel, shown, valueText = shown } = props;
    const { less = "\u2212", more = "+" } = props;

    return (
        <div className="size-control">
            <button type="button" aria-label={lessLabel} disabled={value <= min} onClick={() => onChange(value - step)}>
                <span aria-hidden="true">{less}</span>
            </button>
            <input
                id={id}
                type="range"
                aria-label={label}
                min={min}
                max={max}
                step={step}
                value={value}
                aria-valuetext={valueText}
                onChange={(e) => onChange(Number(e.target.value))}
            />
            <button type="button" aria-label={moreLabel} disabled={value >= max} onClick={() => onChange(value + step)}>
                <span aria-hidden="true">{more}</span>
            </button>
            <output htmlFor={id}>{shown}</output>
        </div>
    );
}
