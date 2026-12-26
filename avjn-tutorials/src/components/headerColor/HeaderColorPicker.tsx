import "./headerColor.css";
import { isDarkBack } from "../../features/settings/headColor";
import { backPages, paintable } from "../../features/settings/themePalette";
import { Dialog } from "../Dialog";
import { Tag } from "../Tag";
import { HoldSlider } from "./HoldSlider";
import { ShadeArea } from "./ShadeArea";
import {
    BACK_SHADES,
    BACKGROUNDS,
    HEAD_SHADES,
    HUE_MAX,
    hueColor,
    hueOf,
    joinParts,
    parseCode,
    parseHex,
    sampleBadge,
    sampleGradient,
    splitParts,
    THEMES,
} from "./themes";
import { type CSSProperties, type ReactNode, useId, useState } from "react";

interface HeaderColorPickerProps {
    open: boolean;
    /** The color in use; "" for the app's own blue. */
    value: string;
    /** The page background in use; "" for the usual white, or near black. */
    back: string;
    /** Called at every change, so the page shows it at once. */
    onChange: (value: string) => void;
    onBackChange: (value: string) => void;
    onClose: () => void;
}

const DIRECTIONS = [
    { angle: 90, label: "Across \u2192" },
    { angle: 180, label: "Down \u2193" },
    { angle: 135, label: "Diagonal \u2198" },
];

/**
 * A window for the app's colors, in two parts that don't touch each other: the headings, with the accents that follow
 * them, and the page background behind everything.
 */
export function HeaderColorPicker({ open, value, back, onChange, onBackChange, onClose }: HeaderColorPickerProps) {
    const [part, setPart] = useState<"headers" | "background">("headers");
    const headers = part === "headers";

    return (
        <Tag name="HeaderColorPicker">
            <Dialog
                open={open}
                title="Theme color"
                onClose={onClose}
                className="options header-color"
                footer={
                    <>
                        <button
                            type="button"
                            className="reset-button"
                            disabled={(headers ? value : back) === ""}
                            onClick={() => (headers ? onChange("") : onBackChange(""))}
                        >
                            {headers ? "Reset to Blue" : "Reset to White"}
                        </button>
                        <button type="button" className="reset-button" onClick={onClose}>
                            Close
                        </button>
                    </>
                }
            >
                {open && (
                    <>
                        <Sample value={value} back={back}>
                            <div className="head-parts" role="group" aria-label="What to paint">
                                {(["headers", "background"] as const).map((each) => (
                                    <button
                                        key={each}
                                        type="button"
                                        className="reset-button"
                                        aria-pressed={part === each}
                                        onClick={() => setPart(each)}
                                    >
                                        {each === "headers" ? "Headers" : "Background"}
                                    </button>
                                ))}
                            </div>
                        </Sample>

                        {headers ? (
                            <HeaderChoices value={value} onChange={onChange} />
                        ) : (
                            <BackgroundChoices back={back} onChange={onBackChange} />
                        )}
                    </>
                )}
            </Dialog>
        </Tag>
    );
}

function HeaderChoices({ value, onChange }: { value: string; onChange: (value: string) => void }) {
    const parts = splitParts(value);
    const set = (change: Partial<typeof parts>) => onChange(joinParts({ ...parts, ...change }));

    // While the headings are one color, a new main color takes the second along; a two-color theme keeps its second.
    const setMain = (from: string) => {
        set({ from, to: parts.to === parts.from ? from : parts.to });
        return from;
    };

    return (
        <Tag name="HeaderChoices">
            <>
                <h3>Themes</h3>
                <div className="head-themes">
                    {THEMES.map((theme) => (
                        <button
                            key={theme.name}
                            type="button"
                            className="reset-button"
                            aria-pressed={value === theme.value}
                            onClick={() => onChange(theme.value)}
                        >
                            <span aria-hidden="true" style={{ background: sampleGradient(theme.value) }} />
                            {theme.name}
                        </button>
                    ))}
                </div>

                <h3>Custom</h3>
                <ShadeArea value={parts.from} range={HEAD_SHADES} onChange={setMain} />
                <ColorField label="Main color" value={parts.from} parse={parseHex} onChange={setMain} />
                <ColorField label="Second heading color" value={parts.to} parse={parseHex} onChange={(to) => set({ to })} />
                <AmountField
                    label="Strength"
                    min={10}
                    value={parts.strength}
                    track={`linear-gradient(90deg, var(--bg), ${parts.from})`}
                    thumb={parts.from}
                    onChange={(strength) => set({ strength })}
                />
                <AmountField
                    label="Fade to the end"
                    min={0}
                    value={parts.fade}
                    track={`linear-gradient(90deg, ${parts.to}, var(--bg))`}
                    thumb={parts.to}
                    onChange={(fade) => set({ fade })}
                />
                <div className="head-label">Direction</div>
                <div className="head-directions" role="group" aria-label="Direction">
                    {DIRECTIONS.map(({ angle, label }) => (
                        <button
                            key={angle}
                            type="button"
                            className="reset-button"
                            aria-pressed={parts.angle === angle}
                            onClick={() => set({ angle })}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </>
        </Tag>
    );
}

function BackgroundChoices({ back, onChange }: { back: string; onChange: (value: string) => void }) {
    // Which shades the drag area offers; it starts with those of the background in use.
    const [chosen, setChosen] = useState<"light" | "dark" | null>(null);
    const inUse = back && isDarkBack(back) ? "dark" : "light";
    const shades = chosen ?? inUse;
    // The usual background shows as the white it is until a color is picked.
    const shown = back || "#ffffff";

    function pick(color: string) {
        const next = paintable(color);
        setChosen(null);
        onChange(next);
        return next;
    }

    return (
        <Tag name="BackgroundChoices">
            <>
                <h3>Themes</h3>
                <div className="head-themes">
                    {BACKGROUNDS.map((theme) => (
                        <button
                            key={theme.name}
                            type="button"
                            className="reset-button"
                            aria-pressed={back === theme.value}
                            onClick={() => {
                                setChosen(null);
                                onChange(theme.value);
                            }}
                        >
                            <span className="head-back" aria-hidden="true" style={{ background: theme.value || "#fff" }} />
                            {theme.name}
                        </button>
                    ))}
                </div>

                <h3>Custom</h3>
                <div className="head-shades" role="group" aria-label="Shades">
                    {(["light", "dark"] as const).map((each) => (
                        <button
                            key={each}
                            type="button"
                            className="reset-button"
                            aria-pressed={shades === each}
                            onClick={() => setChosen(each)}
                        >
                            {each === "light" ? "Light shades" : "Dark shades"}
                        </button>
                    ))}
                </div>
                <ShadeArea key={shades} value={shown} range={BACK_SHADES[shades]} onChange={pick} />
                <ColorField label="Background color" value={shown} parse={parseCode} onChange={pick} />
            </>
        </Tag>
    );
}

/**
 * A lesson heading on the page background, as they will look in either theme. It stays in view while the choices scroll
 * under it, with whatever is passed to it below the sample.
 */
function Sample({ value, back, children }: { value: string; back: string; children: ReactNode }) {
    // Starts in the look the page has now.
    const [picked, setPicked] = useState(() => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"));
    // A dark background has no light look.
    const dark = back !== "" && isDarkBack(back);
    const scheme = dark ? "dark" : picked;
    const [light, deep] = back ? backPages(back) : ["#fff", "#16171d"];

    return (
        <Tag name="Sample">
            <div className="head-previews" role="group" aria-label="Preview">
                <div className="head-schemes">
                    {["light", "dark"].map((each) => (
                        <button
                            key={each}
                            type="button"
                            className="reset-button"
                            aria-pressed={scheme === each}
                            disabled={dark && each === "light"}
                            title={dark && each === "light" ? "A dark background uses the dark look" : undefined}
                            onClick={() => setPicked(each)}
                        >
                            {each === "light" ? "Light" : "Dark"}
                        </button>
                    ))}
                </div>
                <div
                    className={`head-sample ${scheme}`}
                    style={{ colorScheme: scheme, background: scheme === "dark" ? deep : light }}
                >
                    <div style={{ background: sampleGradient(value) }}>
                        <span style={sampleBadge(value)}>M3</span>
                        Operators and Expressions
                    </div>
                    <p>Calculate and compare values.</p>
                </div>
                {children}
            </div>
        </Tag>
    );
}

/** One color: a hue slider and, for any other shade, its code. */
interface ColorFieldProps {
    label: string;
    value: string;
    /** Makes a typed code usable. Headings' colors also get a hue slider. */
    parse: (text: string) => string | null;
    onChange: (value: string) => void;
}

function ColorField({ label, value, parse, onChange }: ColorFieldProps) {
    const id = useId();
    // What is being typed, until it leaves the box.
    const [typed, setTyped] = useState<string | null>(null);

    return (
        <Tag name="ColorField">
            <div className="head-field">
                <div className="head-label">
                    <label htmlFor={id}>{label}</label>
                    <input
                        type="text"
                        aria-label={`${label} code`}
                        spellCheck={false}
                        maxLength={7}
                        value={typed ?? value}
                        onChange={(e) => setTyped(e.target.value)}
                        onBlur={() => {
                            const hex = typed === null ? null : parse(typed);
                            setTyped(null);
                            if (hex) {
                                onChange(hex);
                            }
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.currentTarget.blur();
                            }
                        }}
                    />
                </div>
                {parse === parseHex && (
                    <HoldSlider
                        id={id}
                        className="head-hue"
                        min={0}
                        max={HUE_MAX}
                        value={hueOf(value)}
                        style={{ "--thumb": value } as CSSProperties}
                        onChange={(next) => onChange(hueColor(next))}
                    />
                )}
            </div>
        </Tag>
    );
}

interface AmountFieldProps {
    label: string;
    min: number;
    value: number;
    track: string;
    thumb: string;
    onChange: (value: number) => void;
}

function AmountField({ label, min, value, track, thumb, onChange }: AmountFieldProps) {
    const id = useId();

    return (
        <Tag name="AmountField">
            <div className="head-field">
                <div className="head-label">
                    <label htmlFor={id}>{label}</label>
                    <output htmlFor={id}>{value}%</output>
                </div>
                <HoldSlider
                    id={id}
                    min={min}
                    max={100}
                    step={5}
                    value={value}
                    style={{ "--track": track, "--thumb": thumb } as CSSProperties}
                    onChange={onChange}
                />
            </div>
        </Tag>
    );
}
