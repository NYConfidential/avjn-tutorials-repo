import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Description } from "../../components/Description";
import { StepSlider } from "../../components/StepSlider";
import { Tag } from "../../components/Tag";
import {
    CONTENT_WIDTH_MAX,
    CONTENT_WIDTH_MIN,
    CONTENT_WIDTH_STEP,
    contentWidthChanged,
    effectiveWidth,
    fitScreenChanged,
} from "../settings/fontSettingsSlice";
import { useId } from "react";

/**
 * The width of the lesson column: text, headings, code boxes, quizzes and the Quizzes and Interview Questions pages.
 * Only the Contents tab has it, so it has no "Same as Application" switch; Reset to defaults on the Application tab takes it back to the saved default.
 */
export function ContentWidthField() {
    const dispatch = useAppDispatch();
    const width = useAppSelector((state) => state.fontSettings.current.contentWidth);
    const fitScreen = useAppSelector((state) => state.fontSettings.current.fitScreen);
    const realWidth = useAppSelector((state) => effectiveWidth(state.fontSettings.current));
    const id = useId();
    const set = (value: number) => dispatch(contentWidthChanged(value));

    return (
        <Tag name="ContentWidthField">
            <div className="field content-width-field">
                <Description name="About lesson width">
                    <p className="field-note">
                        How much of the room for the lesson its text, code boxes and quizzes take. Above 100% the page scrolls
                        sideways. Fit to screen fills the screen, with only a small margin at the edges.
                    </p>
                </Description>
                <div className="field-label-row">
                    <label htmlFor={`${id}-width`}>Width</label>
                    <label className="inherit-toggle">
                        <input
                            type="checkbox"
                            checked={fitScreen}
                            onChange={(e) => dispatch(fitScreenChanged(e.target.checked))}
                        />
                        Fit to screen
                    </label>
                </div>
                <StepSlider
                    id={`${id}-width`}
                    min={CONTENT_WIDTH_MIN}
                    max={CONTENT_WIDTH_MAX}
                    step={CONTENT_WIDTH_STEP}
                    value={width}
                    onChange={set}
                    lessLabel="Narrower lesson column"
                    moreLabel="Wider lesson column"
                    less={"\u2192\u2190"}
                    more={"\u2190\u2192"}
                    shown={`${width}%`}
                />
                <div className={`width-sample${fitScreen ? " fit" : ""}`} aria-label="Width preview" role="group">
                    <p style={{ width: `${realWidth}%` }}>
                        Variables hold values your program works with. Each one has a type, a name and a value.
                    </p>
                </div>
            </div>
        </Tag>
    );
}
