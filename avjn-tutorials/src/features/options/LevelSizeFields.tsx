import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Description } from "../../components/Description";
import { FontControl } from "../../components/FontControl";
import { Tag } from "../../components/Tag";
import { LEVEL_NAMES, LEVEL_PREFIXES } from "../outline/levelLabels";
import { findFont } from "../settings/fonts";
import {
    CONTENT_LEVELS,
    defaultTicked,
    effectiveHeaderWeight,
    effectiveItemWeight,
    fontsFor,
    HEADER_LEVELS,
    headerScaleChanged,
    headerWeightChanged,
    HEADING_SCALE_MAX,
    HEADING_SCALE_MIN,
    HEADING_SCALE_STEP,
    itemScaleChanged,
    itemWeightChanged,
    resolveGroup,
} from "../settings/fontSettingsSlice";
import { headerFollows, itemFollows } from "../settings/isDefault";
import { CustomMark } from "./CustomMark";
import type { ReactNode } from "react";

/**
 * The headers on the lesson pages: a size and a weight for each level, apart from the text's; they keep the text's
 * font. Only the Contents tab has them.
 */
export function HeaderSizeFields() {
    const dispatch = useAppDispatch();
    const layers = useAppSelector((state) => state.fontSettings.current);
    const font = findFont(fontsFor("content"), resolveGroup(layers, "content").font);

    return (
        <Tag name="HeaderSizeFields">
            <LevelGroup
                label="Headers"
                about={
                    <Description name="About header sizes">
                        <p className="field-note">
                            The headers on the lesson pages, without changing the text. They keep the same font, and grow and
                            shrink with the Application font size, not the content&rsquo;s. Block headings are the small ones over
                            an example, an exercise, sources, type definitions, pitfalls and each question.
                        </p>
                    </Description>
                }
                custom={!HEADER_LEVELS.every((level) => headerFollows(layers, level))}
            >
                {HEADER_LEVELS.map((level, index) => (
                    <FontControl
                        key={level}
                        title={level === "block" ? "Block headings" : LEVEL_NAMES[level]}
                        badge={level === "block" ? undefined : <LevelBadge depth={index + 1} />}
                        font={font}
                        weight={effectiveHeaderWeight(layers, level)}
                        onWeight={(value) => dispatch(headerWeightChanged({ level, value }))}
                        size={layers.headerSizes[level]}
                        min={HEADING_SCALE_MIN}
                        max={HEADING_SCALE_MAX}
                        step={HEADING_SCALE_STEP}
                        onSize={(value) => dispatch(headerScaleChanged({ level, value }))}
                        follows={headerFollows(layers, level)}
                        onDefault={() => dispatch(defaultTicked({ sizes: "headerSizes", level }))}
                    />
                ))}
            </LevelGroup>
        </Tag>
    );
}

/** The rows of the contents menu: a size and a weight for each level's title. Only the Menu tab has them. */
export function ItemSizeFields() {
    const dispatch = useAppDispatch();
    const layers = useAppSelector((state) => state.fontSettings.current);
    const font = findFont(fontsFor("menu"), resolveGroup(layers, "menu").font);

    return (
        <Tag name="ItemSizeFields">
            <LevelGroup
                label="Menu items"
                about={
                    <Description name="About menu item sizes">
                        <p className="field-note">
                            The titles of the contents menu, level by level. The badges keep their size, and the headers on the
                            lesson pages don&rsquo;t change.
                        </p>
                    </Description>
                }
                custom={!CONTENT_LEVELS.every((level) => itemFollows(layers, level))}
            >
                {CONTENT_LEVELS.map((level, index) => (
                    <FontControl
                        key={level}
                        title={LEVEL_NAMES[level]}
                        badge={<LevelBadge depth={index + 1} />}
                        font={font}
                        weight={effectiveItemWeight(layers, level)}
                        onWeight={(value) => dispatch(itemWeightChanged({ level, value }))}
                        size={layers.itemSizes[level]}
                        min={HEADING_SCALE_MIN}
                        max={HEADING_SCALE_MAX}
                        step={HEADING_SCALE_STEP}
                        onSize={(value) => dispatch(itemScaleChanged({ level, value }))}
                        follows={itemFollows(layers, level)}
                        onDefault={() => dispatch(defaultTicked({ sizes: "itemSizes", level }))}
                    />
                ))}
            </LevelGroup>
        </Tag>
    );
}

function LevelBadge({ depth }: { depth: number }) {
    return (
        <span className="level-label" data-level={depth} aria-hidden="true">
            {LEVEL_PREFIXES[depth - 1]}
        </span>
    );
}

interface LevelGroupProps {
    label: string;
    /** The closed description, above the controls. */
    about: ReactNode;
    custom: boolean;
    children: ReactNode;
}

/** The frame both tabs share round their levels. */
function LevelGroup({ label, about, custom, children }: LevelGroupProps) {
    return (
        <div className="field level-size-group" role="group" aria-label={label}>
            <div className="field-label-row">
                <strong>{label}</strong>
                {custom && <CustomMark />}
            </div>
            {about}
            {children}
        </div>
    );
}
