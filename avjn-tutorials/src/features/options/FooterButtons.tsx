import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Tag } from "../../components/Tag";
import {
    appDefaultRestored,
    baseRestored,
    changesDiscarded,
    differsFromBase,
    FONT_SCOPE_IDS,
    type FontScopeId,
    sameAsBase,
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
 * Cancel and Apply once something changes. Cancel takes back the changes on the tab on screen. There are three levels of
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
    const canReset = scope === "app" ? !sameAsBase(current) : differsFromBase(current, scope);

    // Cancel takes back this tab's changes alone, so it has nothing to do while only another tab has some.
    const canCancel = found && !sameLayers(current, fontSettingsReducer(state, changesDiscarded(found)).current);

    return (
        <Tag name="FooterButtons">
            <>
                {found && (
                    <>
                        <button
                            type="button"
                            className="reset-button"
                            disabled={!canReset}
                            title={
                                scope === "app"
                                    ? "Shows your defaults on every tab. Apply keeps them."
                                    : "Goes back to this tab’s own saved default. Apply keeps it."
                            }
                            onClick={() => dispatch(reset)}
                        >
                            Reset to defaults
                        </button>
                        {scope !== "app" && (
                            <button
                                type="button"
                                className="reset-button"
                                disabled={sameLayers(current, fontSettingsReducer(state, appDefaultRestored(scope)).current)}
                                title="Makes everything on this tab follow Application again. Apply keeps it."
                                onClick={() => dispatch(appDefaultRestored(scope))}
                            >
                                Reset to app default
                            </button>
                        )}
                        <button
                            type="button"
                            className="reset-button"
                            disabled={!differsFromBase(current, scope)}
                            title={
                                scope === "app"
                                    ? "Saves these as the default for the whole app; the other tabs keep their differences"
                                    : "Saves this tab’s settings as your default, shown as 100%"
                            }
                            onClick={() => onSetDefault(scope)}
                        >
                            Set as default
                        </button>
                    </>
                )}
                {pending && (
                    <button
                        type="button"
                        className="reset-button"
                        disabled={!canCancel}
                        title="Takes back the changes on this tab that aren’t applied yet"
                        onClick={() => found && dispatch(changesDiscarded(found))}
                    >
                        Cancel
                    </button>
                )}
                <button
                    type="button"
                    className={pending ? "reset-button primary" : "reset-button"}
                    title={pending ? "Keeps these settings, also the next time you open the app" : "Closes the Options window"}
                    onClick={pending ? onApply : onClose}
                >
                    {pending ? "Apply" : "Close"}
                </button>
            </>
        </Tag>
    );
}
