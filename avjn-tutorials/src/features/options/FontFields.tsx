import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Description } from "../../components/Description";
import { FontControl } from "../../components/FontControl";
import { Tag } from "../../components/Tag";
import { findFont, resolveWeight, strongWeight } from "../settings/fonts";
import {
    type DefaultTarget,
    defaultTicked,
    effectiveScale,
    FONT_SCALE_MAX,
    FONT_SCALE_MIN,
    FONT_SCALE_STEP,
    type FontGroupSettings,
    type FontScopeId,
    fontsFor,
} from "../settings/fontSettingsSlice";
import { isDefault } from "../settings/isDefault";
import { CustomMark } from "./CustomMark";
import { BadgeSizeField, RowSpacingField } from "./MenuSliderFields";
import { type CSSProperties, useId } from "react";

interface FontFieldsProps {
    scope: FontScopeId;
    /** The values in use, resolved from the Application settings where the part follows them. */
    values: FontGroupSettings;
    fontNote?: string;
    onFont: (value: string) => void;
    onScale: (value: number) => void;
    onWeight: (value: number) => void;
}

const TEXT_TITLES: Record<FontScopeId, string> = { app: "Text", menu: "Menu", code: "Code text", content: "Lesson text" };

export function FontFields({ scope, values, fontNote, onFont, onScale, onWeight }: FontFieldsProps) {
    const dispatch = useAppDispatch();
    const layers = useAppSelector((state) => state.fontSettings.current);
    const fontTarget: DefaultTarget = { scope, fields: ["font"] };
    const textTarget: DefaultTarget = { scope, fields: ["scale", "weight"] };
    const fonts = fontsFor(scope);
    const font = findFont(fonts, values.font);
    const id = useId();

    return (
        <Tag name="FontFields">
            <>
                <div className="field">
                    <div className="field-label-row">
                        <label htmlFor={`${id}-font`}>Font</label>
                        <DefaultToggle
                            checked={isDefault(layers, fontTarget)}
                            onCheck={() => dispatch(defaultTicked(fontTarget))}
                        />
                    </div>
                    <select id={`${id}-font`} value={font.id} onChange={(e) => onFont(e.target.value)}>
                        {fonts.map((option) => (
                            <option key={option.id} value={option.id} style={{ fontFamily: option.stack }}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                    {fontNote && (
                        <Description name="About the code font">
                            <p className="field-note">{fontNote}</p>
                        </Description>
                    )}
                </div>

                {scope === "menu" ? (
                    // The menu's sizes and weights are set level by level, further down.
                    <>
                        <BadgeSizeField />
                        <RowSpacingField />
                    </>
                ) : (
                    <>
                        <div className="field">
                            <FontControl
                                title={TEXT_TITLES[scope]}
                                font={font}
                                weight={values.weight}
                                onWeight={onWeight}
                                size={values.scale}
                                min={FONT_SCALE_MIN}
                                max={FONT_SCALE_MAX}
                                step={FONT_SCALE_STEP}
                                onSize={onScale}
                                follows={isDefault(layers, textTarget)}
                                onDefault={() => dispatch(defaultTicked(textTarget))}
                            />
                        </div>
                        <FontPreview scope={scope} values={values} />
                    </>
                )}
            </>
        </Tag>
    );
}

/** A sample of a part's text in its font, weight and real size. */
function FontPreview({ scope, values }: { scope: FontScopeId; values: FontGroupSettings }) {
    const font = findFont(fontsFor(scope), values.font);
    const size = useAppSelector((state) => effectiveScale(state.fontSettings.current, scope)) / 100;
    const previewStyle: CSSProperties = { fontFamily: font.stack, ...weightStyle(resolveWeight(font, values.weight)) };
    const strong = weightStyle(resolveWeight(font, strongWeight(values.weight)));

    return (
        <Tag name="FontPreview">
            <div className={`font-preview font-preview-${scope}`} aria-label="Preview" role="group">
                {scope === "app" && (
                    <div style={{ ...previewStyle, fontSize: `calc(16px * ${size})` }}>
                        <div className="font-preview-heading" style={strong}>
                            Example
                        </div>
                        <p>The quick brown fox jumps over the lazy dog. 0123456789</p>
                    </div>
                )}
                {scope === "code" && (
                    <pre className="code-island" style={{ ...previewStyle, fontSize: `calc(15px * ${size})` }}>
                        <code>
                            {
                                'var greeting = "Hello, C#!";\nConsole.WriteLine($"{greeting} This line is long, to show how long lines wrap or scroll.");'
                            }
                        </code>
                    </pre>
                )}
                {scope === "content" && (
                    <div style={{ ...previewStyle, fontSize: `calc(16px * ${size})` }}>
                        <p>Variables hold values your program works with. 0123456789</p>
                    </div>
                )}
            </div>
        </Tag>
    );
}

/** Inline styles that draw a weight the way the page will, outline included when the font lacks it. */
function weightStyle(weight: { weight: number; stroke: string }): CSSProperties {
    return { fontWeight: weight.weight, WebkitTextStrokeWidth: weight.stroke };
}

/** Ticked while a field shows its default; ticking it puts the default back. Changing the field unticks it. */
function DefaultToggle({ checked, onCheck }: { checked: boolean; onCheck: () => void }) {
    return (
        <span className="field-source-row">
            {!checked && <CustomMark />}
            <label className="inherit-toggle">
                <input type="checkbox" checked={checked} disabled={checked} onChange={onCheck} />
                Same as default
            </label>
        </span>
    );
}
