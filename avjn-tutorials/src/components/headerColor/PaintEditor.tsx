import { Tag } from "../Tag";
import { ColorGroup } from "./ColorGroup";
import { HoldSlider } from "./HoldSlider";
import { ShadeArea } from "./ShadeArea";
import { SwatchSection } from "./SwatchSection";
import {
    fromNumbers,
    GRADIENT_PALETTE,
    gradientGroups,
    halfway,
    type Paint,
    PALETTE,
    parseCode,
    shadesOf,
    toNumbers,
    variationsOf,
} from "./themes";
import { type CSSProperties, Fragment, type ReactNode, useId, useState } from "react";

interface PaintEditorProps {
    paint: Paint;
    /** The theme being set up, whose standard swatches are offered. */
    scheme: "light" | "dark";
    onChange: (change: Partial<Paint>) => void;
    /** The ready-made gradients that have names, of as many colors as asked, mirrored when asked. */
    themes: (count: 2 | 3, reversed: boolean) => ReactNode;
    /** How a set of colors looks as a swatch. */
    look: (colors: string[]) => string;
    /** The box of choices: what is picked in it above the kind, and whether it is open. */
    box: ChoiceBox;
    /** The sample, which stays in view. */
    sample: ReactNode;
    /** A warning about this part, under the sample. */
    notice?: ReactNode;
    /** Controls of this part alone, in the fine tuning at the end. */
    children?: ReactNode;
}

/** The collapsible box at the top, which holds every choice but the colors themselves. */
export interface ChoiceBox {
    open: boolean;
    onToggle: (open: boolean) => void;
    /** What is chosen in the controls, for the box's title. */
    chosen: string[];
    controls: ReactNode;
}

const SHAPES = [
    { kind: "linear", label: "Linear" },
    { kind: "radial", label: "Radial" },
] as const;

/** The usual ways a linear gradient runs; the Angle slider under them has every other. */
const DIRECTIONS = [
    { angle: 90, label: "Horizontal \u2192", name: "Horizontal" },
    { angle: 180, label: "Vertical \u2193", name: "Vertical" },
    { angle: 135, label: "Diagonal \u2198", name: "Diagonal" },
];

/** A color picker for a single color or a gradient of two or three. */
export function PaintEditor({ paint, scheme, onChange, themes, look, box, sample, notice, children }: PaintEditorProps) {
    const { kind, angle, colors } = paint;
    const [at, setAt] = useState(0);
    const index = Math.min(at, colors.length - 1);
    const color = colors[index];
    const solid = kind === "solid";
    // Picking the same color twice leaves a gradient that stores as solid, so the choice of tab is kept here.
    const [gradientChosen, setGradientChosen] = useState(!solid);
    const gradient = gradientChosen || !solid;
    const stops = gradient && solid ? [color, color] : colors;
    const stop = Math.min(at, stops.length - 1);
    const angleId = useId();
    const current = stops[stop];
    // Every ready-made gradient runs the other way while this is on, as does the one in use.
    const [reversed, setReversed] = useState(false);
    const mirrored = (each: readonly string[]) => (reversed ? [...each].reverse() : [...each]);

    // The ready-made gradients of as many colors, and the group that opens with them: the one holding the gradient in
    // use, or else the first, so that swatches show right under the list's title.
    const groups = gradientGroups(GRADIENT_PALETTE[scheme][stops.length === 3 ? 3 : 2]);

    const inUse =
        groups.find((group) => group.colors.some((each) => mirrored(each).join() === stops.join()))?.name ?? groups[0].name;

    function reverse() {
        setReversed(!reversed);
        onChange({ kind: solid ? "linear" : kind, colors: [...stops].reverse() });
    }
    // What the pinned strips show: the color being set, or the whole gradient.
    const gradientLook = gradient && !stops.every((each) => each === current) ? look(stops) : current;
    const number = gradient ? ` ${stop + 1}` : "";

    // How the gradient runs, for the box's title.
    const way = kind === "radial" ? "Radial" : (DIRECTIONS.find((each) => each.angle === angle)?.name ?? `${angle}\u00b0`);

    function setColor(next: string) {
        const all = stops.map((each, i) => (i === stop ? next : each));
        // Headings of one color have no shape to keep; a second color gives them one.
        onChange({ kind: gradient && solid ? "linear" : kind, colors: gradient ? all : [next] });
    }

    function toSolid() {
        setGradientChosen(false);
        setAt(0);
        onChange({ kind: "solid", colors: [color] });
    }

    function toGradient() {
        setGradientChosen(true);
        setAt(1);
        if (solid) {
            // A second color a step away, so that the gradient shows at once.
            const [hue, saturation, lightness] = toNumbers(color, "hsl");
            // From the blues it steps back toward cyan, away from purple.
            const step = hue > 190 && hue < 320 ? -40 : 40;
            const next = fromNumbers([(hue + step + 360) % 360, saturation, lightness > 90 ? 90 : lightness], "hsl");
            onChange({ kind: "linear", colors: [color, next] });
        }
    }

    return (
        <Tag name="PaintEditor">
            <>
                <details
                    className="description head-choices"
                    open={box.open}
                    onToggle={(e) => box.onToggle(e.currentTarget.open)}
                >
                    <summary>
                        {[...box.chosen, gradient ? "Gradient" : "Solid", ...(gradient ? [way] : [])].join(" \u00b7 ")}
                    </summary>
                    {box.controls}
                    <div className="head-parts" role="group" aria-label="Kind">
                        <Choice label="Solid" pressed={!gradient} onClick={toSolid} />
                        <Choice label="Gradient" pressed={gradient} onClick={toGradient} />
                    </div>
                    {gradient && (
                        <>
                            <div className="head-parts" role="group" aria-label="Shape">
                                {SHAPES.map((shape) => (
                                    <Choice
                                        key={shape.kind}
                                        label={shape.label}
                                        pressed={(solid ? "linear" : kind) === shape.kind}
                                        onClick={() => onChange({ kind: shape.kind, colors: stops })}
                                    />
                                ))}
                            </div>
                            <div className="head-parts head-ways" role="group" aria-label="Direction">
                                {DIRECTIONS.map((each) => (
                                    <Choice
                                        key={each.angle}
                                        label={each.label}
                                        name={each.name}
                                        pressed={kind !== "radial" && angle === each.angle}
                                        onClick={() => onChange({ kind: "linear", angle: each.angle, colors: stops })}
                                    />
                                ))}
                            </div>
                            {kind !== "radial" && (
                                <div className="head-field">
                                    <div className="head-label">
                                        <label htmlFor={angleId}>Angle</label>
                                        <output htmlFor={angleId}>{angle}&deg;</output>
                                    </div>
                                    <HoldSlider
                                        id={angleId}
                                        min={0}
                                        max={360}
                                        step={5}
                                        value={angle}
                                        style={{ "--track": "var(--border)" } as CSSProperties}
                                        onChange={(next) => onChange({ kind: "linear", angle: next, colors: stops })}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </details>

                {sample}

                {notice}

                <SwatchSection
                    tools={
                        gradient && (
                            <div className="head-tools">
                                <Choice label={"\u21c4 Reverse"} name="Reverse" pressed={reversed} onClick={reverse} />
                                <Choice
                                    label="+"
                                    name="Add a color"
                                    disabled={stops.length > 2}
                                    onClick={() => {
                                        setAt(1);
                                        onChange({ kind: solid ? "linear" : kind, colors: [stops[0], color, stops[1]] });
                                    }}
                                />
                                <Choice
                                    label={"\u2212"}
                                    name="Remove this color"
                                    disabled={stops.length < 3}
                                    onClick={() => {
                                        setAt(0);
                                        onChange({ kind: solid ? "linear" : kind, colors: stops.filter((_, i) => i !== stop) });
                                    }}
                                />
                            </div>
                        )
                    }
                    buttons={
                        gradient && (
                            <div className="head-stops" role="group" aria-label="Gradient colors">
                                {stops.map((each, i) => (
                                    <Choice
                                        key={i}
                                        label={`${i + 1}`}
                                        name={`Color ${i + 1}`}
                                        pressed={stop === i}
                                        onClick={() => setAt(i)}
                                    >
                                        <span aria-hidden="true" style={{ background: each }} />
                                    </Choice>
                                ))}
                            </div>
                        )
                    }
                >
                    <ColorGroup name="Fine Tune" className="head-tune">
                        <ShadeArea key={stop} value={stops[stop]} onChange={setColor} />
                        <Numbers value={stops[stop]} onChange={setColor} />
                        {children}
                    </ColorGroup>
                    {([3, 2] as const).map((count) => (
                        <Fragment key={count}>
                            <ColorGroup
                                name={`Themes of ${count} Colors`}
                                picked={gradientLook}
                                className="head-themed"
                                startOpen={gradient && stops.length === count}
                                fresh
                            >
                                <div
                                    className="head-themes head-wide head-titled"
                                    role="group"
                                    aria-label={`Themes of ${count} Colors`}
                                >
                                    {themes(count, reversed)}
                                </div>
                            </ColorGroup>
                            {gradient && (
                                <ColorGroup name={`Shades of ${count} Colors`} picked={gradientLook} className="head-gradients">
                                    <div className="head-themes head-mine" role="group" aria-label={`Shades of ${count} Colors`}>
                                        {variationsOf(ofCount(stops, count)).map((each, i) => (
                                            <Swatch
                                                key={i}
                                                name={`Shade ${i + 1} of ${count} Colors`}
                                                pressed={each.join() === stops.join()}
                                                color={look(each)}
                                                onClick={() => onChange({ kind: solid ? "linear" : kind, colors: each })}
                                            />
                                        ))}
                                    </div>
                                </ColorGroup>
                            )}
                        </Fragment>
                    ))}
                    {gradient && (
                        <>
                            <ColorGroup
                                key={stops.length}
                                name={`Gradients of ${stops.length} Colors`}
                                className="head-gradients"
                                startOpen
                                fresh
                            >
                                {groups.map((group) => (
                                    <ColorGroup
                                        key={group.name}
                                        name={group.name}
                                        picked={gradientLook}
                                        startOpen={group.name === inUse}
                                    >
                                        <div
                                            className="head-themes head-wide"
                                            role="group"
                                            aria-label={`${group.name} gradients`}
                                        >
                                            {group.colors.map(mirrored).map((each) => (
                                                <Swatch
                                                    key={each.join()}
                                                    name={each.join(" to ")}
                                                    pressed={each.join() === stops.join()}
                                                    color={look(each)}
                                                    onClick={() => onChange({ kind: solid ? "linear" : kind, colors: each })}
                                                />
                                            ))}
                                        </div>
                                    </ColorGroup>
                                ))}
                            </ColorGroup>
                        </>
                    )}
                    <div className="head-solids">
                        <ColorGroup
                            name={gradient ? `Change Color${number}` : "Change Your Color"}
                            className="head-change"
                            startOpen
                        >
                            {PALETTE[scheme].map((group) => (
                                <ColorGroup
                                    key={group.name}
                                    name={group.name}
                                    picked={current}
                                    startOpen={group.colors.includes(current)}
                                >
                                    <div className="head-themes" role="group" aria-label={group.name}>
                                        {group.colors.map((each) => (
                                            <Swatch
                                                key={each}
                                                name={each}
                                                pressed={current === each}
                                                color={each}
                                                onClick={() => setColor(each)}
                                            />
                                        ))}
                                    </div>
                                </ColorGroup>
                            ))}
                        </ColorGroup>
                        <ColorGroup
                            name={gradient ? `Shades of Color${number}` : "Shades of Your Color"}
                            picked={current}
                            className="head-change"
                            startOpen
                        >
                            <div className="head-themes head-mine" role="group" aria-label="Your shades">
                                {shadesOf(current).map((each, i) => (
                                    <Swatch
                                        key={i}
                                        name={`Shade ${i + 1}`}
                                        pressed={each === current}
                                        color={each}
                                        onClick={() => setColor(each)}
                                    />
                                ))}
                            </div>
                        </ColorGroup>
                    </div>
                </SwatchSection>
            </>
        </Tag>
    );
}

interface SwatchProps {
    name: string;
    /** Whether the name is written under the color, not only read out and shown on hover. */
    titled?: boolean;
    pressed?: boolean;
    color: string;
    onClick: () => void;
}

export function Swatch({ name, titled, pressed, color, onClick }: SwatchProps) {
    return (
        <button type="button" className="reset-button" aria-label={name} title={name} aria-pressed={pressed} onClick={onClick}>
            <span aria-hidden="true" style={{ background: color }} />
            {titled && name}
        </button>
    );
}

interface ChoiceProps {
    label: string;
    /** For a screen reader, where the label alone says too little. */
    name?: string;
    pressed?: boolean;
    disabled?: boolean;
    onClick: () => void;
    /** Shown before the label. */
    children?: ReactNode;
}

function Choice({ label, name, pressed, disabled, onClick, children }: ChoiceProps) {
    return (
        <button
            type="button"
            className="reset-button"
            aria-label={name}
            aria-pressed={pressed}
            disabled={disabled}
            onClick={onClick}
        >
            {children}
            {label}
        </button>
    );
}

/** The gradient in use as one of so many colors: the middle one left out, or put in halfway between the two. */
function ofCount(colors: string[], count: 2 | 3): string[] {
    const [first] = colors;
    const last = colors[colors.length - 1];

    if (colors.length === count) {
        return colors;
    }

    return count === 2 ? [first, last] : [first, halfway(first, last), last];
}

/** The color as numbers: its hex code, and the three parts of RGB or HSL. */
function Numbers({ value, onChange }: { value: string; onChange: (value: string) => void }) {
    const [model, setModel] = useState<"rgb" | "hsl">("rgb");
    const numbers = toNumbers(value, model);

    return (
        <Tag name="Numbers">
            <>
                <div className="head-parts" role="group" aria-label="Numbers">
                    <Choice label="RGB" pressed={model === "rgb"} onClick={() => setModel("rgb")} />
                    <Choice label="HSL" pressed={model === "hsl"} onClick={() => setModel("hsl")} />
                </div>
                <div className="head-numbers">
                    <Box label="Hex" text={value} read={parseCode} onChange={onChange} />
                    {[...model.toUpperCase()].map((letter, i) => (
                        <Box
                            key={letter}
                            label={letter}
                            text={String(numbers[i])}
                            read={(text) => {
                                const typed = Number(text);
                                return text.trim() && Number.isFinite(typed) ? fromNumbers(numbers.with(i, typed), model) : null;
                            }}
                            onChange={onChange}
                        />
                    ))}
                </div>
            </>
        </Tag>
    );
}

interface BoxProps {
    label: string;
    text: string;
    /** The color the typed text stands for, or null if it is none. */
    read: (text: string) => string | null;
    onChange: (value: string) => void;
}

function Box({ label, text, read, onChange }: BoxProps) {
    // What is being typed, until it leaves the box.
    const [typed, setTyped] = useState<string | null>(null);

    return (
        <label>
            <input
                type="text"
                aria-label={label}
                spellCheck={false}
                maxLength={7}
                value={typed ?? text}
                onChange={(e) => setTyped(e.target.value)}
                onBlur={() => {
                    const color = typed === null ? null : read(typed);
                    setTyped(null);
                    if (color) {
                        onChange(color);
                    }
                }}
                onKeyDown={(e) => {
                    if (e.key === "Enter") {
                        e.currentTarget.blur();
                    }
                }}
            />
            {label}
        </label>
    );
}
