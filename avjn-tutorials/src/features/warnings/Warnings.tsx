import "../../components/dialog.css";
import "./warnings.css";
import { Dialog } from "../../components/Dialog";
import { Tag } from "../../components/Tag";
import { useWarnings } from "./useWarnings";
import { useState } from "react";

/** The sign beside the front page's title, there only while something is wrong, and the window it opens. */
export function Warnings() {
    const warnings = useWarnings();
    const [open, setOpen] = useState(false);

    if (warnings.length === 0) {
        return null;
    }

    return (
        <Tag name="Warnings">
            <>
                <Tag name="Button">
                    <button
                        type="button"
                        className="warnings-button"
                        aria-haspopup="dialog"
                        aria-label={`Warnings (${warnings.length})`}
                        onClick={() => setOpen(true)}
                    >
                        <svg viewBox="0 0 24 22" aria-hidden="true">
                            <path className="warnings-sign" d="M12 1.5 23 20.5H1Z" />
                            <path className="warnings-mark" d="M12 8v6M12 17.4v.1" />
                        </svg>
                    </button>
                </Tag>
                <Dialog open={open} title="Warnings" onClose={() => setOpen(false)}>
                    <ul className="warnings-list">
                        {warnings.map(({ id, title, text, command }) => (
                            <li key={id}>
                                <h3>{title}</h3>
                                <p>{text}</p>
                                {command && <code>{command}</code>}
                            </li>
                        ))}
                    </ul>
                </Dialog>
            </>
        </Tag>
    );
}
