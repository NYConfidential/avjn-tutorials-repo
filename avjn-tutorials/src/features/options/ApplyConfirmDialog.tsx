import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Dialog } from "../../components/Dialog";
import { rememberChoice } from "../../components/headerColor/sharedThemes";
import { Tag } from "../../components/Tag";
import { getVoiceList } from "../narration/speech";
import { changesApplied, changesDiscarded, type FontScopeId } from "../settings/fontSettingsSlice";
import { settingChanges } from "./changes";
import type { SyntheticEvent } from "react";
import { createPortal } from "react-dom";

interface ApplyConfirmDialogProps {
    open: boolean;
    /** The tab on screen, which is what Cancel puts back. */
    tab: FontScopeId;
    onClose: () => void;
}

function voiceName(uri: string): string {
    if (uri === "") {
        return "Default";
    }
    return getVoiceList().find((voice) => voice.voiceURI === uri)?.name ?? "Not on this device";
}

/**
 * Asks before Apply saves. On the Application tab it says that the whole app changes, and Cancel only closes the
 * question. On a part's tab it lists what will change, and Cancel undoes that tab's changes.
 */
export function ApplyConfirmDialog({ open, tab, onClose }: ApplyConfirmDialogProps) {
    const dispatch = useAppDispatch();
    const { current, applied } = useAppSelector((state) => state.fontSettings);
    const changes = settingChanges(applied, current, voiceName);
    const whole = tab === "app";

    function apply() {
        rememberChoice(
            current.headColor,
            current.headDark,
            current.headColor !== applied.headColor || current.headDark !== applied.headDark,
        );
        dispatch(changesApplied());
        onClose();
    }

    return (
        <Tag name="ApplyConfirmDialog">
            <Dialog
                open={open}
                title={whole ? "Apply to the Whole App?" : "Apply these settings?"}
                className="confirm"
                onClose={onClose}
                footer={
                    whole ? (
                        <>
                            <button type="button" className="reset-button footer-push" onClick={onClose}>
                                Cancel
                            </button>
                            <button type="button" className="reset-button primary" onClick={apply}>
                                Apply
                            </button>
                        </>
                    ) : (
                        <>
                            <button type="button" className="reset-button primary footer-push" onClick={apply}>
                                OK
                            </button>
                            <button
                                type="button"
                                className="reset-button"
                                onClick={() => {
                                    dispatch(changesDiscarded(tab));
                                    onClose();
                                }}
                            >
                                Cancel
                            </button>
                        </>
                    )
                }
            >
                {whole ? (
                    <p>
                        This change affects the whole app. Menu, Code and Contents keep their own font and their differences in
                        size and weight.
                    </p>
                ) : (
                    <>
                        <p>
                            OK applies these settings application-wide: on every page and in every tutorial. Cancel undoes the
                            changes on the {TAB_NAMES[tab]} tab.
                        </p>
                        <h3 className="confirm-heading">What will change:</h3>
                        <ul className="confirm-changes">
                            {changes.map(({ name, from, to }) => (
                                <li key={name}>
                                    <strong>{name}:</strong> {from} &gt; {to}
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </Dialog>
        </Tag>
    );
}

const TAB_NAMES: Record<FontScopeId, string> = { app: "Application", menu: "Menu", code: "Code", content: "Contents" };

const keep = (event: SyntheticEvent) => event.stopPropagation();

/** React passes a portal's events on to what renders it; a window's "close" is missing from a div's own types. */
const OWN_EVENTS = { onClose: keep, onClick: keep };

interface ResetConfirmDialogProps {
    open: boolean;
    title: string;
    text: string;
    onReset: () => void;
    onClose: () => void;
}

/**
 * Asks before any reset, and says what will be lost. It can be asked for from inside the Options window, so it stands
 * outside it on the page, and its closing stays its own.
 */
export function ResetConfirmDialog({ open, title, text, onReset, onClose }: ResetConfirmDialogProps) {
    return createPortal(
        <div {...OWN_EVENTS}>
            <Tag name="ResetConfirmDialog">
                <Dialog
                    open={open}
                    title={title}
                    className="confirm"
                    onClose={onClose}
                    footer={
                        <>
                            <button type="button" className="reset-button footer-push" autoFocus onClick={onClose}>
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="reset-button primary"
                                onClick={() => {
                                    onReset();
                                    onClose();
                                }}
                            >
                                Reset
                            </button>
                        </>
                    }
                >
                    <p>{text}</p>
                </Dialog>
            </Tag>
        </div>,
        document.body,
    );
}
