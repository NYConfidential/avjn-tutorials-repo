import { Tag } from "../Tag";
import { useHold } from "./useHold";
import type { CSSProperties } from "react";

interface HoldSliderProps {
    id?: string;
    label?: string;
    className?: string;
    min: number;
    max: number;
    step?: number;
    value: number;
    style: CSSProperties;
    onChange: (value: number) => void;
}

/** Half the handle's width, the part of each end of the track its middle never reaches. */
const EDGE = 14;

/**
 * A slider that a finger moves only after a press and hold, so that scrolling over it changes nothing. A mouse and the
 * keyboard use it as any slider.
 */
export function HoldSlider({ label, min, max, step = 1, onChange, ...input }: HoldSliderProps) {
    const hold = useHold<HTMLDivElement>((x, _y, box) => {
        const share = Math.min(1, Math.max(0, (x - box.left - EDGE) / (box.width - 2 * EDGE)));
        onChange(min + Math.round((share * (max - min)) / step) * step);
    });

    return (
        <Tag name="HoldSlider">
            <div className="hold-slider" {...hold}>
                <input
                    {...input}
                    type="range"
                    aria-label={label}
                    min={min}
                    max={max}
                    step={step}
                    onChange={(e) => onChange(Number(e.target.value))}
                />
            </div>
        </Tag>
    );
}
