import { readStored, store } from "../../app/storage";
import { Tag } from "../Tag";
import { sampleGradient } from "./themes";
import { useId, useState } from "react";

const KEY = "my-themes";

interface Saved {
    name: string;
    value: string;
}

function readSaved(): Saved[] {
    try {
        const kept: unknown = JSON.parse(readStored(KEY) ?? "[]");
        return Array.isArray(kept)
            ? kept.filter((each: Saved) => typeof each?.name === "string" && typeof each.value === "string")
            : [];
    } catch {
        return [];
    }
}

interface MyThemesProps {
    /** The heading colors in use; "" for the default. */
    value: string;
    onApply: (value: string) => void;
    /** Called once a theme is deleted, to turn everything white. */
    onDelete: () => void;
}

/**
 * The themes saved on this device under a name of the reader's: a drop-down whose rows are painted in their own colors
 * (a browser's own list can't be), a button that deletes the one picked, and one that saves the colors in use.
 */
export function MyThemes({ value, onApply, onDelete }: MyThemesProps) {
    const [saved, setSaved] = useState(readSaved);
    const [open, setOpen] = useState(false);
    const [asking, setAsking] = useState<"delete" | "save" | null>(null);
    const [name, setName] = useState("");
    const listId = useId();
    const picked = saved.find((each) => each.value === value);
    const typed = name.trim();
    const taken = saved.some((each) => each.name.toLowerCase() === typed.toLowerCase());

    function keep(next: Saved[]) {
        setSaved(next);
        store(KEY, JSON.stringify(next));
        setAsking(null);
    }

    return (
        <Tag name="MyThemes">
            <div className="my-themes">
                <div className="my-themes-row">
                    <button
                        type="button"
                        className="reset-button my-themes-pick"
                        aria-expanded={open}
                        aria-controls={listId}
                        disabled={saved.length === 0}
                        onClick={() => setOpen(!open)}
                    >
                        {picked?.name ?? "My themes"}
                        <span className="my-themes-arrow" aria-hidden="true" />
                    </button>
                    {picked && (
                        <button type="button" className="reset-button" onClick={() => setAsking("delete")}>
                            Delete
                        </button>
                    )}
                </div>
                {open && (
                    <ul id={listId} className="my-themes-list" aria-label="My themes">
                        {saved.map((each) => (
                            <li key={each.name}>
                                <button
                                    type="button"
                                    aria-pressed={each.value === value}
                                    style={{ background: sampleGradient(each.value) }}
                                    onClick={() => {
                                        setOpen(false);
                                        setAsking(null);
                                        onApply(each.value);
                                    }}
                                >
                                    <span>{each.name}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
                {asking === "delete" && picked ? (
                    <div className="my-themes-row" role="group" aria-label={`Delete ${picked.name}?`}>
                        <span className="my-themes-ask">Delete “{picked.name}”?</span>
                        <button
                            type="button"
                            className="reset-button"
                            onClick={() => {
                                keep(saved.filter((each) => each !== picked));
                                setOpen(false);
                                onDelete();
                            }}
                        >
                            Yes
                        </button>
                        <button type="button" className="reset-button" onClick={() => setAsking(null)}>
                            No
                        </button>
                    </div>
                ) : asking === "save" ? (
                    <form
                        className="my-themes-row"
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (typed && !taken) {
                                keep([...saved, { name: typed, value }].sort((a, b) => a.name.localeCompare(b.name)));
                                setName("");
                            }
                        }}
                    >
                        <input
                            type="text"
                            aria-label="Theme name"
                            placeholder="Theme name"
                            maxLength={30}
                            autoFocus
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                        <button type="submit" className="reset-button" disabled={!typed || taken}>
                            Save
                        </button>
                    </form>
                ) : (
                    <button type="button" className="reset-button" disabled={!value} onClick={() => setAsking("save")}>
                        Save as theme
                    </button>
                )}
                {asking === "save" && taken && (
                    <p className="head-note" role="status">
                        That name is taken.
                    </p>
                )}
            </div>
        </Tag>
    );
}
