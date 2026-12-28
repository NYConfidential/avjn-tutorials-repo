import "../../components/dialog.css";
import { TUTORIALS } from "../../app/tutorials";
import { Dialog } from "../../components/Dialog";
import type { SyncAnswer } from "./checkSync";
import type { Warning } from "./useWarnings";
import { lazy, Suspense } from "react";

// The files' hashes come with this list, so they load only when the window is opened.
const DifferenceList = lazy(async () => ({ default: (await import("./DifferenceList")).DifferenceList }));

// Only the owner ever presses it, so it too loads with the window.
const SyncButton = lazy(async () => ({ default: (await import("./SyncButton")).SyncButton }));

interface Props {
    open: boolean;
    onClose: () => void;
    warnings: Warning[];
    answer: SyncAnswer | null;
    /** Shows one tutorial's part only, for the sign on its card. */
    only?: string;
}

export function WarningsWindow({ open, onClose, warnings, answer, only }: Props) {
    return (
        <Dialog
            open={open}
            title="Warnings"
            onClose={onClose}
            footer={
                open && (
                    <Suspense>
                        <SyncButton behind={warnings.length > 0} />
                    </Suspense>
                )
            }
        >
            <ul className="warnings-list">
                {warnings.map(({ id, title, tutorials, text, command }) => (
                    <li key={id}>
                        <h3>{title}</h3>
                        <p>{text}</p>
                        {command && <code>{command}</code>}
                        {open &&
                            TUTORIALS.filter((t) => tutorials.includes(t.id) && (!only || t.id === only)).map((t) => (
                                <section key={t.id}>
                                    <h4>{t.title}</h4>
                                    <Suspense>
                                        <DifferenceList id={t.id} database={answer?.database[t.id]} />
                                    </Suspense>
                                </section>
                            ))}
                    </li>
                ))}
            </ul>
        </Dialog>
    );
}
