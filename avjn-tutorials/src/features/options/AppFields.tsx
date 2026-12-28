import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { tutorialUrl } from "../../app/tutorials";
import { Description } from "../../components/Description";
import { Tag } from "../../components/Tag";
import { canSpeak } from "../narration/speech";
import {
    FONT_GROUP_IDS,
    fontChanged,
    scaleChanged,
    showExamplesChanged,
    showExercisesChanged,
    systemRestored,
    themeChanged,
    weightChanged,
} from "../settings/fontSettingsSlice";
import { systemScale } from "../settings/systemSize";
import { THEMES } from "../settings/theme";
import { ApiWaitField } from "./ApiWaitField";
import { ChoiceGroup } from "./ChoiceGroup";
import { CustomMark } from "./CustomMark";
import { FontFields } from "./FontFields";
import { THEME_LABELS } from "./labels";
import { listNames, ownNames, SCOPE_LABELS } from "./optionsTabs";
import { ScopeHeading } from "./ScopeHeading";
import { ScopeNote } from "./ScopeNote";
import { ShareButton } from "./ShareButton";
import { SpeechRateField, SpeechVoiceField } from "./SpeechFields";
import { type Viewer, VIEWER_TITLES } from "./viewers";
import { useState } from "react";

export interface AppFieldsProps {
    onOpenViewer: (viewer: Viewer) => void;
    onPickColor: () => void;
}

export function AppFields({ onOpenViewer, onPickColor }: AppFieldsProps) {
    const dispatch = useAppDispatch();
    const layers = useAppSelector((state) => state.fontSettings.current);

    return (
        <Tag name="AppFields">
            <>
                <ScopeHeading scope="app" />
                <ApiWaitField />
                <div className="app-followers" role="group" aria-label="Which parts follow these settings">
                    <Description name="About the other tabs">
                        <ul>
                            {FONT_GROUP_IDS.map((group) => {
                                const own = ownNames(layers, group);
                                return (
                                    <li key={group}>
                                        <span className="app-follower-name">{SCOPE_LABELS[group].tab}</span>{" "}
                                        {own.length === 0 ? (
                                            <span className="field-source">follows all settings</span>
                                        ) : (
                                            <span className="field-source custom">own {listNames(own)}</span>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </Description>
                </div>
                <FontFields
                    scope="app"
                    values={layers.app}
                    onFont={(value) => dispatch(fontChanged({ scope: "app", value }))}
                    onScale={(value) => dispatch(scaleChanged({ scope: "app", value }))}
                    onWeight={(value) => dispatch(weightChanged({ scope: "app", value }))}
                />
                <ShowFields />
                {canSpeak && <SpeechRateField />}
                {canSpeak && <SpeechVoiceField />}
                <ThemeField />
                <HeadColorField onPick={onPickColor} />
                {/* Here, not under the panel as on the other tabs, so that the reset stays the very last thing. */}
                <ScopeNote />
                <AppActions onOpenViewer={onOpenViewer} />
                <SystemDefaultField />
            </>
        </Tag>
    );
}

/** Only the Application tab has these: they are about the lessons, not about fonts. */
function ShowFields() {
    const dispatch = useAppDispatch();
    const { showExamples, showExercises, base } = useAppSelector((state) => state.fontSettings.current);

    const fields = [
        { label: "Show examples", checked: showExamples, usual: base.showExamples, change: showExamplesChanged },
        { label: "Show exercises", checked: showExercises, usual: base.showExercises, change: showExercisesChanged },
    ];

    return (
        <Tag name="ShowFields">
            <div className="field">
                <Description name="About examples and exercises">
                    <p className="field-note">
                        Shows or hides every example or exercise in all tutorials. Each one still opens and hides on its own.
                    </p>
                </Description>
                {fields.map(({ label, checked, usual, change }) => (
                    <div key={label} className="field-label-row">
                        <label className="choice">
                            <input type="checkbox" checked={checked} onChange={(e) => dispatch(change(e.target.checked))} />
                            <span>{label}</span>
                        </label>
                        {checked !== usual && <CustomMark />}
                    </div>
                ))}
            </div>
        </Tag>
    );
}

/** Light or dark. Only the Application tab has it: it is for the whole app. */
function ThemeField() {
    const dispatch = useAppDispatch();
    const theme = useAppSelector((state) => state.fontSettings.current.theme);
    const baseTheme = useAppSelector((state) => state.fontSettings.current.base.theme);

    return (
        <ChoiceGroup
            name="ThemeField"
            legend="Theme"
            values={THEMES}
            value={theme}
            usual={baseTheme}
            label={(value) => THEME_LABELS[value]}
            onChange={(value) => dispatch(themeChanged(value))}
        />
    );
}

/** The theme color, on a button painted like the headings. Only the Application tab has it: it is for the whole app. */
function HeadColorField({ onPick }: { onPick: () => void }) {
    const custom = useAppSelector(({ fontSettings: { current } }) =>
        (["headColor", "backColor", "headDark", "backDark"] as const).some((key) => current[key] !== current.base[key]),
    );

    return (
        <Tag name="HeadColorField">
            <div className="field">
                {custom && (
                    <div className="choice-source">
                        <CustomMark />
                    </div>
                )}
                <button type="button" className="reset-button head-color-button" aria-haspopup="dialog" onClick={onPick}>
                    Theme color
                </button>
            </div>
        </Tag>
    );
}

/** The Application tab's buttons that open or send something, boxed together right above Reset to system default. */
function AppActions({ onOpenViewer }: { onOpenViewer: (viewer: Viewer) => void }) {
    return (
        <Tag name="AppActions">
            <div className="field app-actions">
                {(Object.keys(VIEWER_TITLES) as Viewer[]).map((viewer) => (
                    <button
                        key={viewer}
                        type="button"
                        className="reset-button"
                        aria-haspopup="dialog"
                        onClick={() => onOpenViewer(viewer)}
                    >
                        {VIEWER_TITLES[viewer]}
                    </button>
                ))}
                <ShareButton
                    label="Share app"
                    title="AVJN Tutorials"
                    url={new URL(tutorialUrl(null), window.location.href).href}
                />
            </div>
        </Tag>
    );
}

/** Only the Application tab has it: the way back to the device's own settings, on every tab. It asks first. */
function SystemDefaultField() {
    const dispatch = useAppDispatch();
    const [asking, setAsking] = useState(false);

    function reset() {
        dispatch(systemRestored(systemScale()));
        setAsking(false);
    }

    return (
        <Tag name="SystemDefaultField">
            <div className="field">
                {asking ? (
                    <div className="system-reset-confirm" role="alertdialog" aria-label="Reset to system default?">
                        <p>
                            <strong>Reset everything?</strong> Every setting on every tab follows this device again, and your
                            saved defaults are erased. This can&rsquo;t be undone.
                        </p>
                        <button type="button" className="reset-button primary" onClick={reset}>
                            OK
                        </button>
                        <button type="button" className="reset-button" autoFocus onClick={() => setAsking(false)}>
                            Cancel
                        </button>
                    </div>
                ) : (
                    <>
                        <Description name="About system default">
                            <p className="field-note">
                                Puts every setting on every tab back to follow this device. Set as default, below, then saves your
                                own starting point for the whole app.
                            </p>
                        </Description>
                        <button type="button" className="reset-button system-reset" onClick={() => setAsking(true)}>
                            Reset to system default
                        </button>
                    </>
                )}
            </div>
        </Tag>
    );
}
