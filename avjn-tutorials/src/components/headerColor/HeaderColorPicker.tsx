import "./headerColor.css";
import { ResetConfirmDialog } from "../../features/options/ApplyConfirmDialog";
import type { ColorKey, FontChoices } from "../../features/settings/fontSettingsSlice";
import {
    backLook,
    backStyle,
    contrast,
    darkPartner,
    hardToRead,
    pageColor,
    saturate,
} from "../../features/settings/themePalette";
import { Dialog } from "../Dialog";
import { Slider } from "../Slider";
import { Tag } from "../Tag";
import { MyThemes, type MyThemesProps } from "./MyThemes";
import { type ChoiceBox, PaintEditor } from "./PaintEditor";
import { PRESETS } from "./presets";
import { cached, loadShared, rememberChoice, type Shared } from "./sharedThemes";
import type { SwatchItem } from "./SwatchGroup";
import {
    BACK_GRADIENTS,
    joinBack,
    joinParts,
    sampleBadge,
    sampleGradient,
    splitBack,
    splitParts,
    STANDARD,
    THEMES,
} from "./themes";
import { type CSSProperties, useEffect, useId, useState } from "react";

type Scheme = "light" | "dark";

interface HeaderColorPickerProps {
    open: boolean;
    /** The colors in use; "" for the app's own. */
    colors: Pick<FontChoices, ColorKey>;
    /** Called at every change, so the page shows it at once. */
    onChange: (key: ColorKey, value: string) => void;
    /** Whether the colors on screen differ from those last applied. */
    pending: boolean;
    /** Keeps the colors on screen. */
    onApply: () => void;
    /** Puts the colors last applied back. */
    onCancel: () => void;
    onClose: () => void;
}

const appScheme = (): Scheme => (document.documentElement.dataset.scheme === "dark" ? "dark" : "light");

/** The app's own themes and the added ones as one list, A to Z. */
const byName = (items: SwatchItem[]) => items.sort((a, b) => a.name.localeCompare(b.name));

/**
 * A window for the app's colors, set up separately for the light and the dark theme, each in two parts that don't touch
 * each other: the headings, with the accents that follow them, and the page background behind everything.
 */
export function HeaderColorPicker({ open, colors, onChange, pending, onApply, onCancel, onClose }: HeaderColorPickerProps) {
    const [part, setPart] = useState<"headers" | "background">("headers");
    // The theme being set up; it starts with the one in use.
    const [scheme, setScheme] = useState<Scheme>(appScheme);
    const [boxOpen, setBoxOpen] = useState(true);
    // The reset being asked about, and kept while its window closes so that its words don't change.
    const [asked, setAsked] = useState<"global" | "white">("white");
    const [asking, setAsking] = useState(false);
    // The themes every device shows, read again each time the window opens.
    const [shared, setShared] = useState<Shared>(cached);
    const globalTheme = shared.themes.find((theme) => theme.id === shared.global);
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

    /** Everything white again, in both themes. */
    function allWhite() {
        onChange("headColor", "");
        onChange("backColor", "");
        onChange("headDark", "auto");
        onChange("backDark", "auto");
    }

    useEffect(() => {
        if (!open) return;
        let current = true;
        void loadShared().then((next) => current && setShared(next));
        return () => {
            current = false;
        };
    }, [open]);

    /** The "G" theme's headings, in both the light and the dark theme. */
    function takeGlobal(value: string) {
        onChange("headColor", value);
        onChange("headDark", value);
        // The dark theme keeps the background it showed.
        if (backDark === "auto") {
            onChange("backDark", darkPartner(backColor));
        }
    }

    /** "Reset to Global": the "G" theme's headings on the usual background, in both themes. */
    function resetToGlobal(value: string) {
        allWhite();
        onChange("headColor", value);
        onChange("headDark", value);
    }

    function ask(which: "global" | "white") {
        setAsked(which);
        setAsking(true);
    }

    // What the window keeps also says whether this device follows the "G" theme from now on.
    function apply() {
        rememberChoice(headColor, headDark, pending);
        onApply();
    }

    // What wasn't applied doesn't outlast the window.
    function close() {
        onCancel();
        onClose();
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
            <>
                <Dialog
                    open={open}
                    title="Theme Builder"
                    onClose={close}
                    className="options header-color"
                    footer={
                        <>
                            {globalTheme && (
                                <button type="button" className="reset-button" onClick={() => ask("global")}>
                                    Reset to Global
                                </button>
                            )}
                            <button type="button" className="reset-button" onClick={() => ask("white")}>
                                Reset to White
                            </button>
                            {pending ? (
                                <>
                                    <button type="button" className="reset-button bottom-left" onClick={onCancel}>
                                        Cancel
                                    </button>
                                    <button type="button" className="reset-button primary bottom-right" onClick={apply}>
                                        Apply
                                    </button>
                                </>
                            ) : (
                                <button type="button" className="reset-button bottom-right" onClick={close}>
                                    Close
                                </button>
                            )}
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
                                    onDelete={allWhite}
                                    shared={shared}
                                    onShared={setShared}
                                    onGlobal={takeGlobal}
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
                <ResetConfirmDialog
                    open={open && asking}
                    title={asked === "global" ? "Reset to Global?" : "Reset to White?"}
                    text={
                        asked === "global"
                            ? "Headings go back to the G theme and the background to white, in light and dark. Nothing is saved until you tap Apply."
                            : "Everything turns white, in light and dark. Nothing is saved until you tap Apply."
                    }
                    onReset={() => (asked === "global" && globalTheme ? resetToGlobal(globalTheme.value) : allWhite())}
                    onClose={() => setAsking(false)}
                />
            </>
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

type ThemesProps = Pick<MyThemesProps, "onDelete" | "shared" | "onShared" | "onGlobal">;

function HeaderChoices({ value, back, scheme, box, onChange, ...themes }: ChoicesProps & ThemesProps) {
    const parts = splitParts(value);
    const set = (change: Partial<typeof parts>) => onChange(joinParts({ ...parts, ...change }));
    const [first] = parts.colors;
    const last = parts.colors[parts.colors.length - 1];

    return (
        <Tag name="HeaderChoices">
            <PaintEditor
                paint={parts}
                value={value}
                onRevert={onChange}
                unset={!value}
                scheme={scheme}
                box={box}
                sample={<Sample value={value} back={back} scheme={scheme} />}
                orderKey={`headers ${scheme}`}
                onSlide={(colors) => set({ colors })}
                notice={<MyThemes value={value} onApply={onChange} {...themes} />}
                onChange={(change) => {
                    // A color picked by hand shows as picked: a ready-made theme's soft, fading look is let go.
                    // The same colors the other way round (Reverse) are no new pick.
                    const picked = change.colors && change.colors.toSorted().join() !== parts.colors.toSorted().join();
                    const soft = parts.strength === STANDARD.strength && parts.fade === STANDARD.fade;
                    set(picked && soft ? { strength: 100, fade: 0, ...change } : change);
                }}
                look={(colors) => `linear-gradient(90deg,${colors})`}
                themes={(count, reversed) =>
                    byName([
                        // The app's own themes have their soft look, and a direction of their own.
                        ...THEMES.filter((theme) => {
                            const own = splitParts(theme.value);
                            // The default and the plain blue stand with the themes of two.
                            return theme.value === "" || theme.name === "Blue"
                                ? count === 2
                                : own.kind !== "solid" && own.colors.length === count;
                        }).map((theme) => {
                            const own = splitParts(theme.value);

                            const next =
                                reversed && own.kind !== "solid"
                                    ? joinParts({ ...own, colors: own.colors.toReversed() })
                                    : theme.value;

                            return {
                                id: theme.name,
                                name: theme.name,
                                look: sampleGradient(next),
                                colors: splitParts(next).colors,
                                pressed: value.replace(/,s\d+$/, "") === next,
                                onPick: () => onChange(next),
                            };
                        }),
                        ...PRESETS[scheme][count].map((preset) => {
                            const colors = reversed ? preset.colors.toReversed() : preset.colors;

                            return {
                                id: preset.name,
                                name: preset.name,
                                look: `linear-gradient(90deg,${colors})`,
                                colors,
                                pressed: parts.colors.join() === colors.join(),
                                onPick: () => {
                                    // In full strength, and in the direction already chosen.
                                    const kind = parts.kind === "solid" ? "linear" : parts.kind;
                                    onChange(joinParts({ ...parts, kind, colors, strength: 100, fade: 0, vivid: 50 }));
                                },
                            };
                        }),
                    ])
                }
            >
                {(touch) => (
                    <>
                        <AmountField
                            label="Fade to end"
                            min={0}
                            usual={0}
                            // White, with nothing picked, has nothing to fade: it starts at none.
                            value={value ? parts.fade : 0}
                            track={`linear-gradient(90deg, ${last}, var(--bg))`}
                            thumb={last}
                            onChange={(fade) => {
                                touch();
                                set({ fade });
                            }}
                        />
                        <AmountField
                            label="Strength"
                            min={0}
                            usual={50}
                            value={parts.vivid ?? 50}
                            track={`linear-gradient(90deg, ${[0, 50, 100].map((vivid) => saturate(first, vivid))})`}
                            thumb={saturate(first, parts.vivid ?? 50)}
                            onChange={(vivid) => {
                                touch();
                                set({ vivid });
                            }}
                        />
                    </>
                )}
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
                value={back}
                onRevert={onChange}
                unset={!back}
                scheme={scheme}
                box={box}
                sample={<Sample value={value} back={back} scheme={scheme} />}
                orderKey={`background ${scheme}`}
                onSlide={(colors) => onChange(joinBack({ ...paint, colors }))}
                notice={
                    hardToRead(back, dark) && (
                        <p className="head-warning" role="status">
                            Text may be hard to read on part of this background.
                        </p>
                    )
                }
                onChange={(change) => onChange(joinBack({ ...paint, ...change }))}
                look={(colors) => backStyle(joinBack({ ...paint, kind: "linear", colors }), true).image || colors[0]}
                themes={(count, reversed) =>
                    byName([
                        ...BACK_GRADIENTS.filter((theme) => fits(theme) && splitBack(theme.value).colors.length === count).map(
                            (theme) => {
                                const own = splitBack(theme.value);
                                const next = reversed ? joinBack({ ...own, colors: own.colors.toReversed() }) : theme.value;

                                return {
                                    id: theme.name,
                                    name: theme.name,
                                    look: backStyle(next, true).image || next,
                                    colors: splitBack(next).colors,
                                    pressed: back === next,
                                    onPick: () => onChange(next),
                                };
                            },
                        ),
                        ...PRESETS[scheme][count].map((preset) => {
                            const colors = reversed ? preset.colors.toReversed() : preset.colors;
                            const kind = paint.kind === "solid" ? "linear" : paint.kind;
                            const next = joinBack({ ...paint, kind, colors });

                            return {
                                id: preset.name,
                                name: preset.name,
                                look: backStyle(joinBack({ ...paint, kind: "linear", colors }), true).image || colors[0],
                                colors,
                                pressed: back === next,
                                onPick: () => onChange(next),
                            };
                        }),
                    ])
                }
            />
        </Tag>
    );
}

/**
 * A lesson heading on the page background, in the theme being set up. It stays in view while the choices scroll under
 * it.
 */
function Sample({ value, back, scheme }: { value: string; back: string; scheme: Scheme }) {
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
                        <span style={sampleBadge(value)}>M1</span>
                        <b>Tutorials</b>
                    </div>
                </div>
            </div>
        </Tag>
    );
}

interface AmountFieldProps {
    label: string;
    min: number;
    usual: number;
    value: number;
    track: string;
    thumb: string;
    onChange: (value: number) => void;
}

function AmountField({ label, min, usual, value, track, thumb, onChange }: AmountFieldProps) {
    const id = useId();

    return (
        <Tag name="AmountField">
            <div className="head-field">
                <div className="head-label">
                    <label htmlFor={id}>{label}</label>
                    <output htmlFor={id}>{value}%</output>
                </div>
                <Slider
                    id={id}
                    min={min}
                    max={100}
                    step={5}
                    value={value}
                    usual={usual}
                    style={{ "--track": track, "--thumb": thumb } as CSSProperties}
                    onChange={onChange}
                />
            </div>
        </Tag>
    );
}
