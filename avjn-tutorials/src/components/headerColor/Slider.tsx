import { Tag } from "../Tag";
import type { CSSProperties } from "react";

interface SliderProps {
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

/** A slider that follows a finger at once. A swipe up or down over it still scrolls the window (headerColor.css). */
export function Slider({ label, onChange, ...input }: SliderProps) {
    return (
        <Tag name="Slider">
            <input {...input} type="range" aria-label={label} onChange={(e) => onChange(Number(e.target.value))} />
        </Tag>
    );
}
