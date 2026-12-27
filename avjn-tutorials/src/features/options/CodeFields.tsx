import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Description } from "../../components/Description";
import { StepSlider } from "../../components/StepSlider";
import { Tag } from "../../components/Tag";
import {
    CODE_COMMENTS,
    CODE_LINES,
    CODE_WIDTH_MAX,
    CODE_WIDTH_MIN,
    CODE_WIDTH_STEP,
    codeCommentsChanged,
    codeFullScreenChanged,
    codeLinesChanged,
    codeWidthChanged,
    FACTORY_CODE_WIDTH,
} from "../settings/fontSettingsSlice";
import { ChoiceGroup } from "./ChoiceGroup";
import { CustomMark } from "./CustomMark";
import { CODE_COMMENTS_LABELS, CODE_LINES_LABELS } from "./labels";
import { useId } from "react";

/**
 * The width the C# examples are formatted for, from 40 to 120 characters, shown as 50% to 150% of the factory 80. Only the Code tab has it, so it has no "Same
 * as Application" switch; Reset to defaults on the Application tab sets it back to 80.
 */
export function CodeWidthField() {
    const dispatch = useAppDispatch();
    const width = useAppSelector((state) => state.fontSettings.current.codeWidth);
    const baseWidth = useAppSelector((state) => state.fontSettings.current.base.codeWidth);
    const id = useId();
    const set = (value: number) => dispatch(codeWidthChanged(value));
    const percent = Math.round((width * 100) / FACTORY_CODE_WIDTH);

    return (
        <Tag name="CodeWidthField">
            <div className="field code-width-field">
                <Description name="About code width">
                    <p className="field-note">
                        Lays out the C# examples, as CSharpier would, for lines of at most {width} characters: a smaller width
                        breaks long statements over more lines, a larger one keeps more on each line. The code boxes always take
                        the whole width of the lesson; Long lines above says what happens to a line that is still too long for its
                        box.
                    </p>
                </Description>
                <div className="field-label-row">
                    <label htmlFor={`${id}-code-width`}>Format code for</label>
                    {width !== baseWidth && <CustomMark />}
                </div>
                <StepSlider
                    id={`${id}-code-width`}
                    min={CODE_WIDTH_MIN}
                    max={CODE_WIDTH_MAX}
                    step={CODE_WIDTH_STEP}
                    value={width}
                    onChange={set}
                    lessLabel="Format code for fewer characters a line"
                    moreLabel="Format code for more characters a line"
                    shown={`${percent}%`}
                    valueText={`${percent}%, ${width} characters a line`}
                />
            </div>
        </Tag>
    );
}

/**
 * Where an output comment, such as "// Output 1: …" at the end of a line that prints, shows. Every other comment
 * explains the code and always sits on its own line above it, so this setting never moves one. Only the Code tab has
 * it, so it has no "Same as Application" switch; Reset to defaults on the Application tab sets it back to the line below when the line is too long.
 */
export function CodeCommentsField() {
    const dispatch = useAppDispatch();
    const codeComments = useAppSelector((state) => state.fontSettings.current.codeComments);
    const baseComments = useAppSelector((state) => state.fontSettings.current.base.codeComments);

    return (
        <ChoiceGroup
            name="CodeCommentsField"
            legend="Output comments"
            values={CODE_COMMENTS}
            value={codeComments}
            usual={baseComments}
            label={(value) => CODE_COMMENTS_LABELS[value].label}
            onChange={(value) => dispatch(codeCommentsChanged(value))}
        >
            <Description name="About output comments">
                <ul>
                    {CODE_COMMENTS.map((value) => (
                        <li key={value}>
                            <strong>{CODE_COMMENTS_LABELS[value].label}:</strong> {CODE_COMMENTS_LABELS[value].hint}
                        </li>
                    ))}
                </ul>
                <p className="field-note">
                    For the comment that shows what a line prints, such as <code>// Output 1: Hello</code>. A comment that
                    explains the code is always on its own line above it, whatever is chosen here.
                </p>
            </Description>
        </ChoiceGroup>
    );
}

/**
 * What long code lines do. Only the Code tab has it, so it has no "Same as Application" switch; Reset to defaults on the
 * Application tab sets it back to wrapping on narrow screens.
 */
export function CodeLinesField() {
    const dispatch = useAppDispatch();
    const codeLines = useAppSelector((state) => state.fontSettings.current.codeLines);
    const baseLines = useAppSelector((state) => state.fontSettings.current.base.codeLines);

    return (
        <ChoiceGroup
            name="CodeLinesField"
            legend="Long lines"
            values={CODE_LINES}
            value={codeLines}
            usual={baseLines}
            label={(value) => CODE_LINES_LABELS[value].label}
            onChange={(value) => dispatch(codeLinesChanged(value))}
        >
            <Description name="About long lines">
                <ul>
                    {CODE_LINES.map((value) => (
                        <li key={value}>
                            <strong>{CODE_LINES_LABELS[value].label}:</strong> {CODE_LINES_LABELS[value].hint}
                        </li>
                    ))}
                </ul>
            </Description>
        </ChoiceGroup>
    );
}

/**
 * Whether examples and exercises have a Full screen button. Only the Code tab has it; Reset to defaults on the
 * Application tab shows the button again.
 */
export function CodeFullScreenField() {
    const dispatch = useAppDispatch();
    const codeFullScreen = useAppSelector((state) => state.fontSettings.current.codeFullScreen);
    const baseFullScreen = useAppSelector((state) => state.fontSettings.current.base.codeFullScreen);

    return (
        <Tag name="CodeFullScreenField">
            <div className="field code-fullscreen-field">
                <Description name="About the Full screen button">
                    <p className="field-note">
                        Opens the example and its output, or the exercise, over the whole screen, which suits a phone held
                        sideways. Back, Escape or the × button close it.
                    </p>
                </Description>
                <div className="field-label-row">
                    <label className="choice">
                        <input
                            type="checkbox"
                            checked={codeFullScreen}
                            onChange={(e) => dispatch(codeFullScreenChanged(e.target.checked))}
                        />
                        <span>Full screen button on examples and exercises</span>
                    </label>
                    {codeFullScreen !== baseFullScreen && <CustomMark />}
                </div>
            </div>
        </Tag>
    );
}
