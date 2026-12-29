import { Slider } from "../Slider";
import { Tag } from "../Tag";
import { ColorGroup } from "./ColorGroup";
import { COLOR_GROUPS } from "./colorGroups";
import { ShadeArea } from "./ShadeArea";
import { ShadeSliders } from "./ShadeSliders";
import { Swatch } from "./Swatch";
import { SwatchGroup, type SwatchItem } from "./SwatchGroup";
import { SwatchSection } from "./SwatchSection";
import { fromNumbers, GRADIENT_PALETTE, gradientGroups, halfway, type Paint, parseCode, toNumbers, variationsOf } from "./themes";
import { type CSSProperties, Fragment, type ReactNode, useId, useState } from "react";

interface PaintEditorProps {
    paint: Paint;
    /** The stored value, which Revert puts back. */
    value: string;
    onRevert: (value: string) => void;
    /** Nothing is picked: the app's own white, which opens as a gradient. */
    unset: boolean;
    /** The theme being set up, whose standard swatches are offered. */
    scheme: "light" | "dark";
    onChange: (change: Partial<Paint>) => void;
    /** The ready-made gradients that have names, of as many colors as asked, mirrored when asked. */
    themes: (count: 2 | 3, reversed: boolean) => SwatchItem[];
    /** Takes colors moved by a slider, which keeps the look they have. */
    onSlide: (colors: string[]) => void;
    /** Which part and theme is set up, so that each keeps its own order of swatches. */
    orderKey: string;
    /** How a set of colors looks as a swatch. */
    look: (colors: string[]) => string;
    /** The box of choices: what is picked in it above the kind, and whether it is open. */
    box: ChoiceBox;
    /** The sample, which stays in view. */
    sample: ReactNode;
    /** A warning about this part, under the sample. */
    notice?: ReactNode;
    /** Sliders of this part alone, first among those of Fine Tune. Each calls touch before it changes anything. */
    children?: (touch: () => void) => ReactNode;
}

/** The collapsible box at the top, which holds every choice but the colors themselves. */
export interface ChoiceBox {
    open: boolean;
    onToggle: (open: boolean) => void;
    /** What is chosen in the controls, for the box's title. */
    chosen: string[];
    controls: ReactNode;
}

/** Where a radial gradient starts; the left one is the usual. */
const STARTS = [
    { place: "", label: "Left" },
    { place: "m", label: "Middle" },
    { place: "r", label: "Right" },
] as const;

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
export function PaintEditor(props: PaintEditorProps) {
    const { paint, scheme, onChange, themes, onSlide, orderKey } = props;
    const { unset, look, box, sample, notice, children, value, onRevert } = props;
    const tuning = useTuning(value);
    const { place = "", size = 50 } = paint;
    const sizeId = useId();
    const { kind, angle, colors } = paint;
    const [at, setAt] = useState(0);
    const index = Math.min(at, colors.length - 1);
    const color = colors[index];
    const solid = kind === "solid";
    // Picking the same color twice leaves a gradient that stores as solid, so the choice of tab is kept here.
    const [gradientChosen, setGradientChosen] = useState<boolean>();
    const gradient = gradientChosen ?? (unset || !solid);
    const stops = gradient && solid ? [color, color] : colors;
    const stop = Math.min(at, stops.length - 1);
    // The gradient that Solid put away, for Gradient to bring back as it was left.
    const [left, setLeft] = useState<Pick<Paint, "kind" | "colors" | "place" | "size"> & { at: number }>();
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

    // One box is open at a time. At first it is the one holding what is in use: its list of themes, or else the
    // gradients, or for a single color the colors.
    const themed = gradient && !unset && themes(stops.length === 3 ? 3 : 2, reversed).some((each) => each.pressed);

    function reverse() {
        setReversed(!reversed);
        onChange({ kind: solid ? "linear" : kind, colors: [...stops].reverse() });
    }
    // How the gradient runs, for the box's title.
    const way = kind === "radial" ? "Radial" : (DIRECTIONS.find((each) => each.angle === angle)?.name ?? `${angle}\u00b0`);

    function setColor(next: string) {
        const all = stops.map((each, i) => (i === stop ? next : each));
        setGradientChosen(gradient);
        // Headings of one color have no shape to keep; a second color gives them one.
        onChange({ kind: gradient && solid ? "linear" : kind, colors: gradient ? all : [next] });
    }

    function toSolid() {
        // One color twice is no gradient to bring back.
        if (gradient) {
            setLeft(solid ? undefined : { kind, colors: stops, place: paint.place, size: paint.size, at: stop });
        }
        setGradientChosen(false);
        setAt(0);
        onChange({ kind: "solid", colors: [color] });
    }

    function toGradient() {
        setGradientChosen(true);
        setAt(left?.at ?? 1);
        if (solid && left) {
            const { kind, colors, place, size } = left;
            onChange({ kind, colors, place, size });
        } else if (solid) {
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
                        <Choice label="Gradient" pressed={gradient} onClick={toGradient} />
                        <Choice label="Solid" pressed={!gradient} onClick={toSolid} />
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
                            {kind === "radial" ? (
                                <>
                                    <div className="head-parts" role="group" aria-label="Start">
                                        {STARTS.map((each) => (
                                            <Choice
                                                key={each.label}
                                                label={each.label}
                                                pressed={place === each.place}
                                                onClick={() => onChange({ place: each.place, colors: stops })}
                                            />
                                        ))}
                                    </div>
                                    <div className="head-field">
                                        <div className="head-label">
                                            <label htmlFor={sizeId}>Size</label>
                                            <output htmlFor={sizeId}>{size}%</output>
                                        </div>
                                        <Slider
                                            id={sizeId}
                                            usual={50}
                                            min={10}
                                            max={90}
                                            step={5}
                                            value={size}
                                            style={{ "--track": "var(--border)" } as CSSProperties}
                                            onChange={(next) => onChange({ size: next, colors: stops })}
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="head-parts head-ways" role="group" aria-label="Direction">
                                        {DIRECTIONS.map((each) => (
                                            <Choice
                                                key={each.angle}
                                                label={each.label}
                                                name={each.name}
                                                pressed={angle === each.angle}
                                                onClick={() => onChange({ kind: "linear", angle: each.angle, colors: stops })}
                                            />
                                        ))}
                                    </div>
                                    <div className="head-field">
                                        <div className="head-label">
                                            <label htmlFor={angleId}>Angle</label>
                                            <output htmlFor={angleId}>{angle}&deg;</output>
                                        </div>
                                        <Slider
                                            id={angleId}
                                            min={0}
                                            max={360}
                                            step={5}
                                            value={angle}
                                            usual={90}
                                            style={{ "--track": "var(--border)" } as CSSProperties}
                                            onChange={(next) => onChange({ kind: "linear", angle: next, colors: stops })}
                                        />
                                    </div>
                                </>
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
                    {gradient && (
                        <>
                            {([3, 2] as const).map((count) => (
                                <Fragment key={count}>
                                    <SwatchGroup
                                        name={`Themes of ${count} Colors`}
                                        orderKey={`${orderKey} themes ${count}`}
                                        // A theme of one color, such as Blue, leaves this list where it is.
                                        items={themes(count, reversed).map((each) => ({
                                            ...each,
                                            onPick: () => {
                                                setGradientChosen(true);
                                                each.onPick();
                                            },
                                        }))}
                                        colors={stops}
                                        onSlide={onSlide}
                                        grid="head-wide head-titled"
                                        titled
                                        className="head-themed"
                                        startOpen={themed && stops.length === count}
                                        fresh
                                    />
                                    {stops.length === count && (
                                        <ColorGroup
                                            key={stops.length}
                                            name={`Gradients of ${stops.length} Colors`}
                                            className="head-gradients"
                                            startOpen={!themed}
                                            fresh
                                        >
                                            {groups.map((group) => (
                                                <SwatchGroup
                                                    key={group.name}
                                                    name={group.name}
                                                    label={`${group.name} gradients`}
                                                    orderKey={`${orderKey} ${stops.length} ${group.name} gradients`}
                                                    items={group.colors.map((own) => {
                                                        const each = mirrored(own);

                                                        return {
                                                            id: own.join(),
                                                            name: each.join(" to "),
                                                            look: look(each),
                                                            colors: each,
                                                            pressed: each.join() === stops.join(),
                                                            onPick: () =>
                                                                onChange({ kind: solid ? "linear" : kind, colors: each }),
                                                        };
                                                    })}
                                                    colors={stops}
                                                    onSlide={onSlide}
                                                    grid="head-wide"
                                                    className="head-group"
                                                    startOpen={group.name === inUse}
                                                />
                                            ))}
                                        </ColorGroup>
                                    )}
                                    <ColorGroup
                                        name={`Shades of ${count} Colors`}
                                        className="head-gradients"
                                        tools={<ShadeSliders colors={stops} onChange={onSlide} />}
                                        toTop
                                    >
                                        <div
                                            className="head-themes head-mine"
                                            role="group"
                                            aria-label={`Shades of ${count} Colors`}
                                        >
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
                                </Fragment>
                            ))}
                        </>
                    )}
                    <div className="head-solids">
                        <ColorGroup
                            name={gradient ? `Change Color ${stop + 1}` : "Change Your Color"}
                            className="head-change"
                            startOpen={!gradient}
                        >
                            {COLOR_GROUPS.map((group) => (
                                <SwatchGroup
                                    key={group.name}
                                    name={group.name}
                                    items={group.colors.map((each) => ({
                                        id: each,
                                        name: each,
                                        look: each,
                                        colors: [each],
                                        pressed: current === each,
                                        onPick: () => setColor(each),
                                    }))}
                                    colors={[current]}
                                    onSlide={([next]) => setColor(next)}
                                    grid="head-colors"
                                    className="head-group"
                                    startOpen={group.colors.includes(current)}
                                />
                            ))}
                        </ColorGroup>
                    </div>
                    <ColorGroup name="Fine Tune" className="head-tune">
                        <div className="head-box">
                            <ShadeArea
                                key={stop}
                                value={stops[stop]}
                                onChange={(next) => {
                                    tuning.touch();
                                    setColor(next);
                                }}
                            />
                            <Numbers
                                value={stops[stop]}
                                onChange={(next) => {
                                    tuning.touch();
                                    setColor(next);
                                }}
                            />
                            {children?.(tuning.touch)}
                            <ShadeSliders
                                key={`shade ${stop}`}
                                full
                                colors={[stops[stop]]}
                                onChange={([next]) => {
                                    tuning.touch();
                                    setColor(next);
                                }}
                            />
                            <button
                                type="button"
                                className="reset-button head-revert"
                                disabled={tuning.before === undefined}
                                onClick={() => {
                                    onRevert(tuning.before!);
                                    tuning.forget();
                                }}
                            >
                                Revert
                            </button>
                        </div>
                    </ColorGroup>
                </SwatchSection>
            </>
        </Tag>
    );
}

/**
 * What the value was before Fine Tune changed it, for as long as it stays as Fine Tune left it: a pick made anywhere
 * else starts over.
 */
function useTuning(value: string) {
    const [kept, setKept] = useState<{ before: string; from: string; after?: string }>();

    // What a change gives is known only once it has been made.
    if (kept && kept.after === undefined && value !== kept.from) {
        setKept({ ...kept, after: value });
    }

    const current = kept && (kept.after === undefined || kept.after === value);
    const before = current && kept.before !== value ? kept.before : undefined;

    return {
        before,
        touch: () => setKept({ before: current ? kept.before : value, from: value }),
        forget: () => setKept(undefined),
    };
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
