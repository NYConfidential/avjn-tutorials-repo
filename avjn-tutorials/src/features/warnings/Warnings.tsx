import "./warnings.css";
import { TUTORIALS } from "../../app/tutorials";
import { Tag } from "../../components/Tag";
import { useWarnings } from "./useWarnings";
import { WarningsWindow } from "./WarningsWindow";
import { useState } from "react";

function WarningSign({ className, label, onClick }: { className: string; label: string; onClick: () => void }) {
    return (
        <Tag name="Button">
            <button type="button" className={className} aria-haspopup="dialog" aria-label={label} onClick={onClick}>
                <svg viewBox="0 0 24 22" aria-hidden="true">
                    <path className="warnings-sign" d="M12 1.5 23 20.5H1Z" />
                    <path className="warnings-mark" d="M12 8v6M12 17.4v.1" />
                </svg>
            </button>
        </Tag>
    );
}

/** The sign beside the front page's title, there only while something is wrong, and the window it opens. */
export function Warnings() {
    const { warnings, answer } = useWarnings();
    const [open, setOpen] = useState(false);

    // An open window stays after a sync has cleared its warning, to say so.
    if (warnings.length === 0 && !open) {
        return null;
    }

    return (
        <Tag name="Warnings">
            <>
                {warnings.length > 0 && (
                    <WarningSign
                        className="warnings-button"
                        label={`Warnings (${warnings.length})`}
                        onClick={() => setOpen(true)}
                    />
                )}
                <WarningsWindow open={open} onClose={() => setOpen(false)} warnings={warnings} answer={answer} />
            </>
        </Tag>
    );
}

/** The sign in the selection controls of a tutorial that something is wrong with. */
export function CardWarning({ id }: { id: string }) {
    const { warnings, answer } = useWarnings();
    const [open, setOpen] = useState(false);
    const own = warnings.filter((warning) => warning.tutorials.includes(id));

    if (own.length === 0 && !open) {
        return null;
    }

    return (
        <Tag name="CardWarning">
            <>
                {own.length > 0 && (
                    <WarningSign
                        className="warnings-button card-warning"
                        label={`Warnings for ${TUTORIALS.find((t) => t.id === id)?.title}`}
                        onClick={() => setOpen(true)}
                    />
                )}
                <WarningsWindow open={open} onClose={() => setOpen(false)} warnings={own} answer={answer} only={id} />
            </>
        </Tag>
    );
}
