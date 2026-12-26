import "./headerColor.css";
import { isTinted, untinted } from "../../features/settings/themePalette";
import { Dialog } from "../Dialog";
import { Tag } from "../Tag";
import { ShadeArea } from "./ShadeArea";
import {
    HUE_MAX,
    hueColor,
    hueOf,
    joinParts,
    parseHex,
    sampleBadge,
    sampleGradient,
    samplePage,
    sampleStripe,
    splitParts,
    THEMES,
    withTint,
} from "./themes";
import { type CSSProperties, useId, useState } from "react";

interface HeaderColorPickerProps {
    open: boolean;
    /** The color in use; "" for the app's own blue. */
    value: string;
    /** Called at every change, so the page shows it at once. */
    onChange: (value: string) => void;
    onClose: () => void;
}

const DIRECTIONS = [
    { angle: 90, label: "Across \u2192" },
    { angle: 180, label: "Down \u2193" },
    { angle: 135, label: "Diagonal \u2198" },
];

/** A window for choosing the app's theme color: ready-made themes, then one's own colors and shape. */
export function HeaderColorPicker({ open, value, onChange, onClose }: HeaderColorPickerProps) {
    const parts = splitParts(value);
    const tinted = isTinted(value);
    // Choosing a theme or a color leaves the background switch as it is.
    const set = (change: Partial<typeof parts>) => onChange(withTint(joinParts({ ...parts, ...change }), tinted));
    // While the headings are one color, a new main color takes the second along; a two-color theme keeps its second.
    const setMain = (from: string) => set({ from, to: parts.to === parts.from ? from : parts.to });

    return (
        <Tag name="HeaderColorPicker">
            <Dialog
                open={open}
                title="Theme color"
                onClose={onClose}
                className="options header-color"
                footer={
                    <>
                        <button type="button" className="reset-button" disabled={value === ""} onClick={() => onChange("")}>
                            Reset to Blue
                        </button>
                        <button type="button" className="reset-button" onClick={onClose}>
                            Close
                        </button>
                    </>
                }
            >
                {open && (
                    <>
                        <Sample value={value} />

                        <label className="choice head-tint">
                            <input
                                type="checkbox"
                                role="switch"
                                checked={tinted}
                                onChange={(e) => onChange(withTint(value, e.target.checked))}
                            />
                            <span>Tint the background</span>
                        </label>

                        <h3>Themes</h3>
                        <div className="head-themes">
                            {THEMES.map((theme) => (
                                <button
                                    key={theme.name}
                                    type="button"
                                    className="reset-button"
                                    aria-pressed={untinted(value) === theme.value}
                                    onClick={() => onChange(withTint(theme.value, tinted))}
                                >
                                    <span
                                        aria-hidden="true"
                                        style={{
                                            background: sampleGradient(theme.value),
                                            borderLeftColor: sampleStripe(theme.value),
                                        }}
                                    />
                                    {theme.name}
                                </button>
                            ))}
                        </div>

                        <h3>Custom</h3>
                        <ShadeArea value={parts.from} onChange={setMain} />
                        <ColorField label="Main color" value={parts.from} onChange={setMain} />
                        <ColorField label="Second heading color" value={parts.to} onChange={(to) => set({ to })} />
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
                )}
            </Dialog>
        </Tag>
    );
}

/** A lesson heading as it will look, in either theme. It stays in view while the choices scroll under it. */
function Sample({ value }: { value: string }) {
    // Starts in the look the page has now.
    const [scheme, setScheme] = useState(() => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"));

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
                            onClick={() => setScheme(each)}
                        >
                            {each === "light" ? "Light" : "Dark"}
                        </button>
                    ))}
                </div>
                <div className={`head-sample ${scheme}`} style={{ colorScheme: scheme, background: samplePage(value) }}>
                    <div style={{ background: sampleGradient(value), borderLeftColor: sampleStripe(value) }}>
                        <span style={sampleBadge(value)}>M3</span>
                        Operators and Expressions
                    </div>
                </div>
            </div>
        </Tag>
    );
}

/** One color: a hue slider and, for any other shade, its code. */
function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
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
                            const hex = typed === null ? null : parseHex(typed);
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
                <input
                    id={id}
                    type="range"
                    className="head-hue"
                    min={0}
                    max={HUE_MAX}
                    value={hueOf(value)}
                    style={{ "--thumb": value } as CSSProperties}
                    onChange={(e) => onChange(hueColor(Number(e.target.value)))}
                />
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
                <input
                    id={id}
                    type="range"
                    min={min}
                    max={100}
                    step={5}
                    value={value}
                    style={{ "--track": track, "--thumb": thumb } as CSSProperties}
                    onChange={(e) => onChange(Number(e.target.value))}
                />
            </div>
        </Tag>
    );
}
