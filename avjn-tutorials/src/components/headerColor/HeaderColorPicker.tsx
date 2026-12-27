import "./headerColor.css";
import type { ColorKey, FontChoices } from "../../features/settings/fontSettingsSlice";
import { backLook, backStyle, contrast, darkPartner, hardToRead, pageColor } from "../../features/settings/themePalette";
import { Dialog } from "../Dialog";
import { Tag } from "../Tag";
import { HoldSlider } from "./HoldSlider";
import { type ChoiceBox, PaintEditor, Swatch } from "./PaintEditor";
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

type Scheme = "light" | "dark";

interface HeaderColorPickerProps {
    open: boolean;
    /** The colors in use; "" for the app's own. */
    colors: Pick<FontChoices, ColorKey>;
    /** Called at every change, so the page shows it at once. */
    onChange: (key: ColorKey, value: string) => void;
    onClose: () => void;
}

const appScheme = (): Scheme => (document.documentElement.dataset.scheme === "dark" ? "dark" : "light");

/**
 * A window for the app's colors, set up separately for the light and the dark theme, each in two parts that don't touch
 * each other: the headings, with the accents that follow them, and the page background behind everything.
 */
export function HeaderColorPicker({ open, colors, onChange, onClose }: HeaderColorPickerProps) {
    const [part, setPart] = useState<"headers" | "background">("headers");
    // The theme being set up; it starts with the one in use.
    const [scheme, setScheme] = useState<Scheme>(appScheme);
    const [boxOpen, setBoxOpen] = useState(true);
    const headers = part === "headers";
    const dark = scheme === "dark";
    const { headColor, backColor, headDark, backDark } = colors;
    const value = dark && headDark !== "auto" ? headDark : headColor;
    const back = !dark ? backColor : backDark !== "auto" ? backDark : darkPartner(backColor);

    function set(which: "head" | "back", next: string) {
        // The first change parts the two themes: the dark one keeps what it showed until now.
        if (headDark === "auto") {
            onChange("headDark", headColor);
        }
        if (backDark === "auto") {
            onChange("backDark", darkPartner(backColor));
        }
        onChange(which === "head" ? (dark ? "headDark" : "headColor") : dark ? "backDark" : "backColor", next);
    }

    const box = {
        open: boxOpen,
        onToggle: setBoxOpen,
        chosen: [dark ? "Dark" : "Light", headers ? "Headers" : "Background"],
        controls: (
            <>
                <div className="head-parts" role="group" aria-label="Theme to set up">
                    {(["light", "dark"] as const).map((each) => (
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
                {scheme !== appScheme() && <p className="head-note">Shows when the app is in the {scheme} theme.</p>}
            </>
        ),
    };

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
                            onClick={() => set(headers ? "head" : "back", "")}
                        >
                            {headers ? "Reset to Blue" : dark ? "Reset to Black" : "Reset to White"}
                        </button>
                        <button type="button" className="reset-button" onClick={onClose}>
                            Close
                        </button>
                    </>
                }
            >
                {open && (
                    <div data-scheme={scheme}>
                        {headers ? (
                            <HeaderChoices
                                key={scheme}
                                value={value}
                                back={back}
                                scheme={scheme}
                                box={box}
                                onChange={(next) => set("head", next)}
                            />
                        ) : (
                            <BackgroundChoices
                                key={scheme}
                                value={value}
                                back={back}
                                scheme={scheme}
                                box={box}
                                onChange={(next) => set("back", next)}
                            />
                        )}
                    </div>
                )}
            </Dialog>
        </Tag>
    );
}

interface ChoicesProps {
    value: string;
    back: string;
    scheme: Scheme;
    box: ChoiceBox;
    onChange: (value: string) => void;
}

function HeaderChoices({ value, back, scheme, box, onChange }: ChoicesProps) {
    const parts = splitParts(value);
    const set = (change: Partial<typeof parts>) => onChange(joinParts({ ...parts, ...change }));
    const [first] = parts.colors;
    const last = parts.colors[parts.colors.length - 1];

    return (
        <Tag name="HeaderChoices">
            <PaintEditor
                paint={parts}
                scheme={scheme}
                box={box}
                sample={(buttons) => (
                    <Sample value={value} back={back} scheme={scheme}>
                        {buttons}
                    </Sample>
                )}
                onChange={(change) => {
                    // A color picked by hand shows as picked: a ready-made theme's soft, fading look is let go.
                    const picked = change.colors && change.colors.join() !== parts.colors.join();
                    const soft = parts.strength === STANDARD.strength && parts.fade === STANDARD.fade;
                    set(picked && soft ? { strength: 100, fade: 0, ...change } : change);
                }}
                look={(colors) => `linear-gradient(90deg,${colors})`}
                swatches={(solid, pick) =>
                    THEMES.filter((theme) => {
                        const own = splitParts(theme.value).kind === "solid";
                        return theme.value === "" || own === solid;
                    }).map((theme) => (
                        <Swatch
                            key={theme.name}
                            name={theme.name}
                            pressed={pick ? pick.color === splitParts(theme.value).colors[0] : value === theme.value}
                            color={sampleGradient(theme.value)}
                            onClick={() => (pick ? pick.set(splitParts(theme.value).colors[0]) : onChange(theme.value))}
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

function BackgroundChoices({ value, back, scheme, box, onChange }: ChoicesProps) {
    const dark = scheme === "dark";
    // The usual dark page is near black, not the white a light one is.
    const plain = dark ? "#16171d" : "#ffffff";
    const paint = splitBack(back || (dark ? plain : ""));
    // Ready-made backgrounds of this theme's own tone, and its default.
    const fits = ({ value }: { value: string }) => !value || contrast(pageColor(value), "#000000") < 6 === dark;

    return (
        <Tag name="BackgroundChoices">
            <PaintEditor
                paint={paint}
                scheme={scheme}
                box={box}
                sample={(buttons) => (
                    <Sample value={value} back={back} scheme={scheme}>
                        {buttons}
                    </Sample>
                )}
                onChange={(change) => onChange(joinBack({ ...paint, ...change }))}
                look={(colors) => backStyle(joinBack({ ...paint, kind: "linear", colors }), true).image || colors[0]}
                swatches={(solid, pick) =>
                    (solid ? BACKGROUNDS : BACK_GRADIENTS)
                        .filter(fits)
                        .map((theme) => (
                            <Swatch
                                key={theme.name}
                                name={dark && !theme.value ? "Black (default)" : theme.name}
                                pressed={pick ? pick.color === (theme.value || plain) : back === theme.value}
                                color={theme.value ? backStyle(theme.value, true).image || theme.value : plain}
                                onClick={() => (pick ? pick.set(theme.value || plain) : onChange(theme.value))}
                            />
                        ))
                }
            >
                {hardToRead(back, dark) && (
                    <p className="head-warning" role="status">
                        Text may be hard to read on part of this background.
                    </p>
                )}
            </PaintEditor>
        </Tag>
    );
}

/**
 * A lesson heading on the page background, in the theme being set up. It stays in view while the choices scroll under
 * it, with whatever is passed to it below the sample.
 */
function Sample({ value, back, scheme, children }: { value: string; back: string; scheme: Scheme; children: ReactNode }) {
    const asPicked = scheme === "dark";
    // A background may be read in the other look: pale under dark text, deep under light.
    const look = backLook(back, asPicked) || scheme;
    const painted = back ? backStyle(back, asPicked) : { color: "light-dark(#fff,#16171d)", image: "" };

    return (
        <Tag name="Sample">
            <div className="head-previews" role="group" aria-label="Preview">
                <div
                    className={`head-sample ${look}`}
                    style={{ colorScheme: look, background: [painted.image, painted.color].filter(Boolean).join(" ") }}
                >
                    <div style={{ background: sampleGradient(value) }}>
                        <span style={sampleBadge(value)}>M3</span>
                        <b>Operators and Expressions</b>
                    </div>
                    <p>Calculate and compare values.</p>
                </div>
                {children}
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
