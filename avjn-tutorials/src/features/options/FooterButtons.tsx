import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { globalValue } from "../../components/headerColor/sharedThemes";
import { Tag } from "../../components/Tag";
import {
    appDefaultRestored,
    baseRestored,
    changesDiscarded,
    colorChanged,
    differsFromBase,
    FONT_SCOPE_IDS,
    type FontScopeId,
    sameLayers,
    tabBaseRestored,
} from "../settings/fontSettingsSlice";
import fontSettingsReducer from "../settings/fontSettingsSlice";
import { type OptionsTab } from "./optionsTabs";

interface FontDefaultsButtonsProps {
    tab: OptionsTab;
    onSetDefault: (tab: FontScopeId) => void;
    onApply: () => void;
    onClose: () => void;
}

/**
 * The bottom buttons of the Options window: two on top, and under them the rest, ending in Close, which turns into
 * Cancel and Apply once something changes, Apply on a row of its own. None is ever greyed out: one with nothing to do changes nothing. Cancel takes
 * back the changes on the tab on screen, or every unapplied change where that tab has none. There are three levels of
 * defaults: the device's (Reset to system default, on the Application tab), the Application's (its Set as default) and
 * each part's own (its tab's Set as default). Reset to defaults goes back to the tab's own level and Reset to app
 * default, on a part's tab, to the Application's. Both wait for Apply.
 */
export function FontDefaultsButtons({ tab, onSetDefault, onApply, onClose }: FontDefaultsButtonsProps) {
    const dispatch = useAppDispatch();
    const state = useAppSelector((store) => store.fontSettings);
    const { current, applied } = state;
    const pending = !sameLayers(current, applied);
    const found = FONT_SCOPE_IDS.find((id) => id === tab);
    // The Usage tab has no settings, so it has only Close or Apply.
    const scope = found ?? "app";
    const reset = scope === "app" ? baseRestored() : tabBaseRestored(scope);

    function cancel() {
        const own = found && !sameLayers(current, fontSettingsReducer(state, changesDiscarded(found)).current);
        (own ? [found] : FONT_SCOPE_IDS).forEach((id) => dispatch(changesDiscarded(id)));
    }

    /** The default theme of the headings is the "G" theme, where there is one; it is set with the Application's. */
    function resetToDefaults() {
        dispatch(reset);
        const value = scope === "app" ? globalValue() : undefined;

        if (value) {
            dispatch(colorChanged(["headColor", value]));

            // A dark theme already following the light one has nothing to change.
            if (!(applied.headColor === value && applied.headDark === "auto")) {
                dispatch(colorChanged(["headDark", value]));
            }
        }
    }

    // With nothing of its own to save there is nothing to ask about, and saving would apply what still waits.
    function setDefault() {
        if (differsFromBase(current, scope)) {
            onSetDefault(scope);
        }
    }

    return (
        <Tag name="FooterButtons">
            <>
                {found && (
                    <>
                        <button
                            type="button"
                            className="reset-button"
                            title={
                                scope === "app"
                                    ? "Shows your defaults on every tab. Apply keeps them."
                                    : "Goes back to this tab’s own saved default. Apply keeps it."
                            }
                            onClick={resetToDefaults}
                        >
                            Reset to defaults
                        </button>
                        {scope !== "app" && (
                            <button
                                type="button"
                                className="reset-button"
                                title="Makes everything on this tab follow Application again. Apply keeps it."
                                onClick={() => dispatch(appDefaultRestored(scope))}
                            >
                                Reset to app default
                            </button>
                        )}
                        <button
                            type="button"
                            className="reset-button"
                            title={
                                scope === "app"
                                    ? "Saves these as the default for the whole app; the other tabs keep their differences"
                                    : "Saves this tab’s settings as your default, shown as 100%"
                            }
                            onClick={setDefault}
                        >
                            Set as default
                        </button>
                    </>
                )}
                {pending && (
                    <button
                        type="button"
                        className="reset-button"
                        title="Takes back this tab’s changes that aren’t applied yet, or all of them if it has none"
                        onClick={cancel}
                    >
                        Cancel
                    </button>
                )}
                {pending ? (
                    <button
                        key="apply"
                        type="button"
                        className="reset-button primary apply-row"
                        title="Keeps these settings, also the next time you open the app"
                        onClick={onApply}
                    >
                        Apply
                    </button>
                ) : (
                    <button
                        key="close"
                        type="button"
                        className="reset-button"
                        title="Closes the Options window"
                        onClick={onClose}
                    >
                        Close
                    </button>
                )}
            </>
        </Tag>
    );
}
