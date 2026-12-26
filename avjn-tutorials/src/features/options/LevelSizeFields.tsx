import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Tag } from "../../components/Tag";
import type { ContentLevel } from "../../types/lesson";
import { LEVEL_NAMES, LEVEL_PREFIXES } from "../curriculum/levelLabels";
import { findFont, resolveWeight, WEIGHT_NAMES, WEIGHT_STEPS } from "../settings/fonts";
import {
    CONTENT_LEVELS,
    effectiveHeaderSize,
    effectiveItemSize,
    effectiveScale,
    FACTORY_HEADING_SCALE,
    fontsFor,
    headerScaleChanged,
    type HeaderSizes,
    headerWeightChanged,
    HEADING_SCALE_MAX,
    HEADING_SCALE_MIN,
    HEADING_SCALE_STEP,
    itemScaleChanged,
    resolveGroup,
} from "../settings/fontSettingsSlice";
import { Description } from "./Description";
import { type CSSProperties, type ReactNode, useId } from "react";

/**
 * The headers on the lesson pages: a size for each level and one weight for all, apart from the text size; they keep the
 * text's font. Only the Contents tab has them; Reset to defaults on the Application tab sets them back to 100%.
 */
export function HeaderSizeFields() {
    const dispatch = useAppDispatch();
    const layers = useAppSelector((state) => state.fontSettings.current);
    const font = findFont(fontsFor("content"), resolveGroup(layers, "content").font);
    const weight = resolveWeight(font, layers.headerWeight);

    const sample = (level: ContentLevel): CSSProperties => ({
        fontFamily: font.stack,
        fontWeight: weight.weight,
        WebkitTextStrokeWidth: weight.stroke,
        fontSize: `calc(18px * ${effectiveScale(layers, "app") / 100} * ${effectiveHeaderSize(layers, level) / 100})`,
    });

    return (
        <Tag name="HeaderSizeFields">
            <LevelSizeGroup
                about={
                    <Description name="About header sizes">
                        <p className="field-note">
                            The headers on the lesson pages, without changing the text. They keep the same font, and grow and
                            shrink with the Application font size, not the content&rsquo;s.
                        </p>
                    </Description>
                }
                label="Header font size"
                noun="header"
                sizes={layers.headerSizes}
                sampleStyle={sample}
                onChange={(level, value) => dispatch(headerScaleChanged({ level, value }))}
            >
                <HeaderWeightField />
            </LevelSizeGroup>
        </Tag>
    );
}

/** The rows of the contents menu: a size for each level's title and badge. Only the Menu tab has them. */
export function ItemSizeFields() {
    const dispatch = useAppDispatch();
    const layers = useAppSelector((state) => state.fontSettings.current);
    const menu = resolveGroup(layers, "menu");
    const font = findFont(fontsFor("menu"), menu.font);
    const weight = resolveWeight(font, menu.weight);

    const sample = (level: ContentLevel): CSSProperties => ({
        fontFamily: font.stack,
        fontWeight: weight.weight,
        WebkitTextStrokeWidth: weight.stroke,
        fontSize: `calc(15px * ${effectiveScale(layers, "menu") / 100} * ${effectiveItemSize(layers, level) / 100})`,
    });

    return (
        <Tag name="ItemSizeFields">
            <LevelSizeGroup
                about={
                    <Description name="About menu item sizes">
                        <p className="field-note">
                            The titles and badges of the contents menu, level by level, without changing the headers on the lesson
                            pages.
                        </p>
                    </Description>
                }
                label="Menu item font size"
                noun="menu item"
                sizes={layers.itemSizes}
                sampleStyle={sample}
                onChange={(level, value) => dispatch(itemScaleChanged({ level, value }))}
            />
        </Tag>
    );
}

interface LevelSizeGroupProps {
    label: string;
    /** What is sized, in a row's sample and its slider's names: "header" or "menu item". */
    noun: string;
    sizes: HeaderSizes;
    sampleStyle: (level: ContentLevel) => CSSProperties;
    onChange: (level: ContentLevel, value: number) => void;
    /** The closed description, above the five sliders. */
    about: ReactNode;
    /** Shown under the five sliders. */
    children?: ReactNode;
}

/** The control both tabs share: for each of the five levels, its badge, a sample and a slider. */
function LevelSizeGroup({ label, noun, sizes, sampleStyle, onChange, about, children }: LevelSizeGroupProps) {
    const custom = CONTENT_LEVELS.some((level) => sizes[level] !== FACTORY_HEADING_SCALE);

    return (
        <div className="field level-size-group" role="group" aria-label={label}>
            <div className="field-label-row">
                <span>{label}</span>
                {custom && <span className="field-source custom">Custom</span>}
            </div>
            {about}
            {CONTENT_LEVELS.map((level, index) => (
                <LevelSizeRow
                    key={level}
                    level={level}
                    depth={index + 1}
                    noun={noun}
                    scale={sizes[level]}
                    style={sampleStyle(level)}
                    onChange={(value) => onChange(level, value)}
                />
            ))}
            {children}
        </div>
    );
}

/** One weight for the headers of all five levels; the samples above show it. */
function HeaderWeightField() {
    const dispatch = useAppDispatch();
    const weight = useAppSelector((state) => state.fontSettings.current.headerWeight);
    const usual = useAppSelector((state) => state.fontSettings.current.base.headerWeight);
    const id = useId();

    return (
        <Tag name="HeaderWeightField">
            <div>
                <div className="field-label-row">
                    <label htmlFor={id}>Header weight</label>
                    {weight !== usual && <span className="field-source custom">Custom</span>}
                </div>
                <select id={id} value={weight} onChange={(e) => dispatch(headerWeightChanged(Number(e.target.value)))}>
                    {WEIGHT_STEPS.map((step) => (
                        <option key={step} value={step}>
                            {WEIGHT_NAMES[step]}
                        </option>
                    ))}
                </select>
            </div>
        </Tag>
    );
}

interface LevelSizeRowProps {
    level: ContentLevel;
    depth: number;
    noun: string;
    scale: number;
    style: CSSProperties;
    onChange: (value: number) => void;
}

function LevelSizeRow({ level, depth, noun, scale, style, onChange }: LevelSizeRowProps) {
    const id = useId();
    const name = LEVEL_NAMES[level].toLowerCase();

    return (
        <Tag name="LevelSizeRow">
            <div className="level-size-row">
                <div className="level-size-sample">
                    <span className="level-label" data-level={depth} aria-hidden="true">
                        {level === "subsection" ? "Ss1.1" : LEVEL_PREFIXES[depth - 1]}
                    </span>
                    <div className="level-sample" style={style}>
                        {LEVEL_NAMES[level]} {noun}
                    </div>
                </div>
                <div className="size-control">
                    <button
                        type="button"
                        aria-label={`Smaller ${name} ${noun}s`}
                        disabled={scale <= HEADING_SCALE_MIN}
                        onClick={() => onChange(scale - HEADING_SCALE_STEP)}
                    >
                        <span aria-hidden="true">A{"\u2212"}</span>
                    </button>
                    <input
                        id={id}
                        type="range"
                        aria-label={`${LEVEL_NAMES[level]} ${noun} font size`}
                        min={HEADING_SCALE_MIN}
                        max={HEADING_SCALE_MAX}
                        step={HEADING_SCALE_STEP}
                        value={scale}
                        aria-valuetext={`${scale}%`}
                        onChange={(e) => onChange(Number(e.target.value))}
                    />
                    <button
                        type="button"
                        aria-label={`Larger ${name} ${noun}s`}
                        disabled={scale >= HEADING_SCALE_MAX}
                        onClick={() => onChange(scale + HEADING_SCALE_STEP)}
                    >
                        <span aria-hidden="true">A+</span>
                    </button>
                    <output htmlFor={id}>{scale}%</output>
                </div>
            </div>
        </Tag>
    );
}
