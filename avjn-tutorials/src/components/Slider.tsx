import "./slider.css";
import { Tag } from "./Tag";
import { type CSSProperties, type InputHTMLAttributes, type PointerEvent, useRef } from "react";

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "type"> {
    label?: string;
    min: number;
    max: number;
    value: number;
    onChange: (value: number) => void;
    /** The default: marked on the bar, and put back by a double tap on the knob. */
    usual?: number;
    /** Puts the default back, where that takes more than setting `usual`. */
    onReset?: () => void;
}

/** How far from the knob's middle a tap still counts as on it, how long between two taps, and how far a tap may move. */
const REACH = 22;
const DOUBLE_MS = 400;
const SLACK = 10;

/** The width of the knob in slider.css. */
const KNOB = 22;

/**
 * The app's one slider: a thick bar and a round knob. It follows a finger at once, and a swipe up or down over it still
 * scrolls the window.
 */
export function Slider({ label, onChange, usual, onReset, className, style, ...input }: SliderProps) {
    const { min, max, value } = input;
    const marked = usual !== undefined && usual >= min && usual <= max;
    const share = (at: number) => (max > min ? (at - min) / (max - min) : 0);
    const tap = useRef({ at: 0, x: 0, second: false });

    function onPointerDown({ currentTarget, clientX, timeStamp }: PointerEvent<HTMLInputElement>) {
        const box = currentTarget.getBoundingClientRect();
        const knob = box.left + KNOB / 2 + share(value) * (box.width - KNOB);
        const last = tap.current;
        const second = last.at > 0 && timeStamp - last.at < DOUBLE_MS && Math.abs(clientX - last.x) <= SLACK;

        tap.current = { at: second || Math.abs(clientX - knob) <= REACH ? timeStamp : 0, x: clientX, second };
    }

    function onPointerUp({ clientX }: PointerEvent<HTMLInputElement>) {
        const { x, second } = tap.current;

        if (Math.abs(clientX - x) > SLACK) {
            // A drag, not a tap.
            tap.current.at = 0;
        } else if (second) {
            tap.current.at = 0;
            if (onReset) {
                onReset();
            } else if (usual !== undefined) {
                onChange(usual);
            }
        }
    }

    return (
        <Tag name="Slider">
            <input
                {...input}
                type="range"
                className={["slider", marked && "marked", className].filter(Boolean).join(" ")}
                style={marked ? ({ ...style, "--mark": share(usual) } as CSSProperties) : style}
                aria-label={label}
                onChange={(e) => onChange(Number(e.target.value))}
                onPointerDown={onPointerDown}
                onPointerUp={onPointerUp}
                onPointerCancel={() => (tap.current.at = 0)}
            />
        </Tag>
    );
}
