import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Tag } from "../../components/Tag";
import { changesDiscarded, differsFromBase, FONT_GROUP_IDS, FONT_SCOPE_IDS, sameLayers } from "../settings/fontSettingsSlice";
import fontSettingsReducer from "../settings/fontSettingsSlice";
import { type OptionsTab } from "./optionsTabs";

interface FontDefaultsButtonsProps {
    tab: OptionsTab;
    onReset: () => void;
    onApply: () => void;
    onClose: () => void;
}

/**
 * The bottom buttons of the Options window: Close, which turns into Cancel and Apply once something changes. A part's
 * tab also has "Reset to Default", lit while the tab differs from the Application. None is ever greyed out: one with
 * nothing to do changes nothing. Cancel takes back the changes on the tab on screen, or every unapplied change where
 * that tab has none.
 */
export function FontDefaultsButtons({ tab, onReset, onApply, onClose }: FontDefaultsButtonsProps) {
    const dispatch = useAppDispatch();
    const state = useAppSelector((store) => store.fontSettings);
    const { current, applied } = state;
    const pending = !sameLayers(current, applied);
    const found = FONT_SCOPE_IDS.find((id) => id === tab);
    const part = FONT_GROUP_IDS.find((id) => id === tab);
    const differs = part !== undefined && differsFromBase(current, part);

    function cancel() {
        const own = found && !sameLayers(current, fontSettingsReducer(state, changesDiscarded(found)).current);
        (own ? [found] : FONT_SCOPE_IDS).forEach((id) => dispatch(changesDiscarded(id)));
    }

    return (
        <Tag name="FooterButtons">
            <>
                {pending ? (
                    <>
                        <button
                            type="button"
                            className="reset-button"
                            title="Takes back this tab’s changes that aren’t applied yet, or all of them if it has none"
                            onClick={cancel}
                        >
                            Cancel
                        </button>
                        <button
                            key="apply"
                            type="button"
                            className="reset-button primary"
                            title="Keeps these settings, also the next time you open the app"
                            onClick={onApply}
                        >
                            Apply
                        </button>
                    </>
                ) : (
                    <>
                        {part && (
                            <button
                                type="button"
                                className={differs ? "reset-button differs" : "reset-button"}
                                title="Makes everything on this tab the same as Application again"
                                onClick={differs ? onReset : undefined}
                            >
                                Reset to Default
                            </button>
                        )}
                        <button
                            key="close"
                            type="button"
                            className="reset-button"
                            title="Closes the Options window"
                            onClick={onClose}
                        >
                            Close
                        </button>
                    </>
                )}
            </>
        </Tag>
    );
}
