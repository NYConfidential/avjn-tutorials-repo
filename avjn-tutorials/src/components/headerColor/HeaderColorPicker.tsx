import "./headerColor.css";
import { backLook, backStyle, hardToRead } from "../../features/settings/themePalette";
import { Dialog } from "../Dialog";
import { Tag } from "../Tag";
import { HoldSlider } from "./HoldSlider";
import { PaintEditor, Swatch } from "./PaintEditor";
import {
    BACK_GRADIENTS,
    BACKGROUNDS,
    joinBack,
    joinParts,
    sampleBadge,
    sampleGradient,
    splitBack,
    splitParts,
    STANDARD,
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
    const [first] = parts.colors;
    const last = parts.colors[parts.colors.length - 1];

    return (
        <Tag name="HeaderChoices">
            <PaintEditor
                paint={parts}
                onChange={(change) => {
                    // A color picked by hand shows as picked: a ready-made theme's soft, fading look is let go.
                    const picked = change.colors && change.colors.join() !== parts.colors.join();
                    const soft = parts.strength === STANDARD.strength && parts.fade === STANDARD.fade;
                    set(picked && soft ? { strength: 100, fade: 0, ...change } : change);
                }}
                look={(colors) => `linear-gradient(90deg,${colors})`}
                swatches={(solid) =>
                    THEMES.filter((theme) => {
                        const own = splitParts(theme.value).kind === "solid";
                        return theme.value === "" || own === solid;
                    }).map((theme) => (
                        <Swatch
                            key={theme.name}
                            name={theme.name}
                            pressed={value === theme.value}
                            color={sampleGradient(theme.value)}
                            onClick={() => onChange(theme.value)}
                        />
                    ))
                }
            >
                <AmountField
                    label="Strength"
                    min={10}
                    value={parts.strength}
                    track={`linear-gradient(90deg, var(--bg), ${first})`}
                    thumb={first}
                    onChange={(strength) => set({ strength })}
                />
                <AmountField
                    label="Fade to the end"
                    min={0}
                    value={parts.fade}
                    track={`linear-gradient(90deg, ${last}, var(--bg))`}
                    thumb={last}
                    onChange={(fade) => set({ fade })}
                />
            </PaintEditor>
        </Tag>
    );
}

function BackgroundChoices({ back, onChange }: { back: string; onChange: (value: string) => void }) {
    const paint = splitBack(back);

    return (
        <Tag name="BackgroundChoices">
            <PaintEditor
                paint={paint}
                onChange={(change) => onChange(joinBack({ ...paint, ...change }))}
                look={(colors) => backStyle(joinBack({ ...paint, kind: "linear", colors })).image || colors[0]}
                swatches={(solid) =>
                    (solid ? BACKGROUNDS : BACK_GRADIENTS).map((theme) => (
                        <Swatch
                            key={theme.name}
                            name={theme.name}
                            pressed={back === theme.value}
                            color={theme.value ? backStyle(theme.value).image || theme.value : "#fff"}
                            onClick={() => onChange(theme.value)}
                        />
                    ))
                }
            >
                {hardToRead(back) && (
                    <p className="head-warning" role="status">
                        Text may be hard to read on part of this background.
                    </p>
                )}
            </PaintEditor>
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
    // Some backgrounds read in one look only.
    const forced = backLook(back);
    const scheme = forced || picked;
    const painted = back ? backStyle(back) : { color: "light-dark(#fff,#16171d)", image: "" };

    return (
        <Tag name="Sample">
            <div className="head-previews" role="group" aria-label="Preview">
                <div
                    className={`head-sample ${scheme}`}
                    style={{ colorScheme: scheme, background: [painted.image, painted.color].filter(Boolean).join(" ") }}
                >
                    <div style={{ background: sampleGradient(value) }}>
                        <span style={sampleBadge(value)}>M3</span>
                        <b>Operators and Expressions</b>
                    </div>
                    <p>Text</p>
                </div>
                <div className="head-bar">
                    <div className="head-schemes">
                        {["light", "dark"].map((each) => (
                            <button
                                key={each}
                                type="button"
                                className="reset-button"
                                aria-pressed={scheme === each}
                                disabled={forced !== "" && forced !== each}
                                title={forced && forced !== each ? `This background uses the ${forced} look` : undefined}
                                onClick={() => setPicked(each)}
                            >
                                {each === "light" ? "Light" : "Dark"}
                            </button>
                        ))}
                    </div>
                    {children}
                </div>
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
