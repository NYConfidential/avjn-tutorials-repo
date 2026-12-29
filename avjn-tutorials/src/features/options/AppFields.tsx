import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { tutorialUrl } from "../../app/tutorials";
import { chooseColors, globalValue } from "../../components/headerColor/sharedThemes";
import { StepSlider } from "../../components/StepSlider";
import { Tag } from "../../components/Tag";
import { canSpeak } from "../narration/speech";
import {
    DENSITIES,
    DENSITY_SCALE_MAX,
    DENSITY_SCALE_MIN,
    DENSITY_SCALE_STEP,
    densityChanged,
    fontChanged,
    globalRestored,
    scaleChanged,
    showExamplesChanged,
    showExercisesChanged,
    sizesChanged,
    systemRestored,
    themeChanged,
    weightChanged,
} from "../settings/fontSettingsSlice";
import { systemScale } from "../settings/systemSize";
import { THEMES } from "../settings/theme";
import { ApiWaitField } from "./ApiWaitField";
import { ResetConfirmDialog } from "./ApplyConfirmDialog";
import { ChoiceGroup } from "./ChoiceGroup";
import { CustomMark } from "./CustomMark";
import { DefaultToggle, FontFields } from "./FontFields";
import { DENSITY_LABELS, SIZE_FIELDS, THEME_LABELS } from "./labels";
import { NarrationField } from "./NarrationField";
import { OptionsHelp } from "./OptionsHelp";
import { ScopeNote } from "./ScopeNote";
import { ShareButton } from "./ShareButton";
import { SpeechRateField, SpeechVoiceField } from "./SpeechFields";
import { type Viewer, VIEWER_TITLES } from "./viewers";
import { type ReactNode, useId, useRef, useState } from "react";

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
                <OptionsHelp scope="app" />
                <ApiWaitField />
                {canSpeak && <NarrationField />}
                <FontFields
                    scope="app"
                    values={layers.app}
                    onFont={(value) => dispatch(fontChanged({ scope: "app", value }))}
                    onScale={(value) => dispatch(scaleChanged({ scope: "app", value }))}
                    onWeight={(value) => dispatch(weightChanged({ scope: "app", value }))}
                />
                <ShowFields />
                {canSpeak && (
                    <SpeechVoiceField>
                        <SpeechRateField />
                    </SpeechVoiceField>
                )}
                <LineFields />
                <DensityField />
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

/** The widths of lines and gaps. Only the Application tab has them: they are for the whole app. */
function LineFields() {
    const dispatch = useAppDispatch();
    const sizes = useAppSelector((state) => state.fontSettings.current.sizes);
    const base = useAppSelector((state) => state.fontSettings.current.base.sizes);

    return (
        <Tag name="LineFields">
            <>
                {SIZE_FIELDS.map(({ label, name, max, start, less, more }) => {
                    const value = sizes[name] ?? start;
                    const usual = base[name] ?? start;

                    const set = (next: number) => {
                        const moved = { ...sizes, [name]: next };

                        // Where it stands until moved needs no saving.
                        if (next === start) {
                            delete moved[name];
                        }

                        dispatch(sizesChanged({ sizes: moved }));
                    };

                    return (
                        <LineField
                            key={name}
                            label={label}
                            max={max}
                            value={value}
                            shown={`${value}px`}
                            less={less}
                            more={more}
                            usual={usual}
                            onChange={set}
                        >
                            <DefaultToggle checked={value === usual} onCheck={() => set(usual)} unmarked />
                        </LineField>
                    );
                })}
            </>
        </Tag>
    );
}

interface LineFieldProps {
    label: string;
    max: number;
    less: string;
    more: string;
    value: number;
    usual: number;
    shown: string;
    onChange: (value: number) => void;
    children: ReactNode;
}

function LineField({ label, max, less, more, value, usual, shown, onChange, children }: LineFieldProps) {
    const id = useId();

    return (
        <div className="field line-field">
            <div className="field-label-row">
                <label htmlFor={id}>{label}</label>
                {children}
            </div>
            <StepSlider
                id={id}
                min={0}
                max={max}
                step={1}
                value={value}
                usual={usual}
                onChange={onChange}
                lessLabel={`${less} ${label.toLowerCase()}`}
                moreLabel={`${more} ${label.toLowerCase()}`}
                shown={shown}
            />
        </div>
    );
}

/** Tighter or roomier controls. Only the Application tab has it: it is for the whole app. */
function DensityField() {
    const dispatch = useAppDispatch();
    const density = useAppSelector((state) => state.fontSettings.current.density);
    const baseDensity = useAppSelector((state) => state.fontSettings.current.base.density);
    const scale = useAppSelector((state) => state.fontSettings.current.densityScale);
    const baseScale = useAppSelector((state) => state.fontSettings.current.base.densityScale);
    const id = useId();
    const holder = useRef<HTMLDivElement>(null);
    const sizeField = useRef<HTMLDivElement>(null);

    const resize = (value: number) =>
        holdStill(sizeField.current?.lastElementChild, () => dispatch(sizesChanged({ densityScale: value })));

    return (
        // options.css gives this no box; density.css keeps what is in it at the normal size under Custom.
        <div className="density-settings" ref={holder}>
            <ChoiceGroup
                name="DensityField"
                legend="Density"
                values={DENSITIES}
                value={density}
                usual={baseDensity}
                label={(value) => DENSITY_LABELS[value]}
                onChange={(value) => holdStill(holder.current?.firstElementChild, () => dispatch(densityChanged(value)))}
            />
            {density === "custom" && (
                <Tag name="DensityScaleField">
                    <div className="field" ref={sizeField}>
                        <div className="field-label-row">
                            <label htmlFor={id}>Custom density</label>
                            <DefaultToggle checked={scale === baseScale} onCheck={() => resize(baseScale)} unmarked />
                        </div>
                        <StepSlider
                            id={id}
                            min={DENSITY_SCALE_MIN}
                            max={DENSITY_SCALE_MAX}
                            step={DENSITY_SCALE_STEP}
                            value={scale}
                            onChange={resize}
                            usual={baseScale}
                            lessLabel="Smaller everything"
                            moreLabel="Bigger everything"
                            shown={`${scale}%`}
                        />
                    </div>
                </Tag>
            )}
        </div>
    );
}

/** The window shows the new sizes at once, so this scrolls it to keep what is being used under the finger. */
function holdStill(element: Element | null | undefined, change: () => void) {
    const body = element?.closest<HTMLElement>(".dialog-body");
    const top = element?.getBoundingClientRect().top ?? 0;
    change();
    if (element && body) {
        // The window may be zoomed: scrollTop counts its own pixels, the box's top the screen's.
        requestAnimationFrame(() => {
            const zoom = body.getBoundingClientRect().height / body.offsetHeight || 1;
            body.scrollTop += (element.getBoundingClientRect().top - top) / zoom;
        });
    }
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
                    Theme Builder
                </button>
            </div>
        </Tag>
    );
}

/** The Application tab's buttons that open or send something, boxed together right above the reset buttons. */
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

/** The two ways back, on the Application tab alone: to the shared theme, or to the device's own settings. Each asks. */
function SystemDefaultField() {
    const dispatch = useAppDispatch();
    const [asking, setAsking] = useState<"global" | "system" | null>(null);

    return (
        <Tag name="SystemDefaultField">
            <div className="field">
                <button type="button" className="reset-button system-reset" onClick={() => setAsking("global")}>
                    Reset to Global Default
                </button>
                <button type="button" className="reset-button system-reset" onClick={() => setAsking("system")}>
                    Reset to System Settings
                </button>
                <ResetConfirmDialog
                    open={asking === "global"}
                    title="Reset to Global Default?"
                    text="The app goes back to the shared theme, and every other setting returns to its built-in default. Your customizations will be removed."
                    onReset={() => {
                        dispatch(globalRestored(globalValue() ?? ""));
                        chooseColors("global");
                    }}
                    onClose={() => setAsking(null)}
                />
                <ResetConfirmDialog
                    open={asking === "system"}
                    title="Reset to System Settings?"
                    text="Every customization will be removed, and the app will follow your device’s settings."
                    onReset={() => {
                        dispatch(systemRestored(systemScale()));
                        // White from now on, not the shared theme.
                        chooseColors("local");
                    }}
                    onClose={() => setAsking(null)}
                />
            </div>
        </Tag>
    );
}
