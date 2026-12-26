import "./headerColor.css";
import { Dialog } from "../Dialog";
import { Tag } from "../Tag";
import { HUE_MAX, hueColor, hueOf, joinParts, parseHex, sampleGradient, splitParts, THEMES } from "./themes";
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

/** A window for choosing the headings' color: ready-made themes, then one's own colors and shape. */
export function HeaderColorPicker({ open, value, onChange, onClose }: HeaderColorPickerProps) {
    const parts = splitParts(value);
    const set = (change: Partial<typeof parts>) => onChange(joinParts({ ...parts, ...change }));

    return (
        <Tag name="HeaderColorPicker">
            <Dialog
                open={open}
                title="Header color"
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
                        <div className="head-previews" role="group" aria-label="Preview">
                            {(["light", "dark"] as const).map((scheme) => (
                                <div
                                    key={scheme}
                                    className={scheme}
                                    style={{ colorScheme: scheme, background: sampleGradient(value) }}
                                >
                                    {scheme === "light" ? "Light" : "Dark"}
                                </div>
                            ))}
                        </div>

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
                        <ColorField label="Start color" value={parts.from} onChange={(from) => set({ from })} />
                        <ColorField label="End color" value={parts.to} onChange={(to) => set({ to })} />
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
