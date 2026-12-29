import { readStored, store } from "../../app/storage";
import { Tag } from "../Tag";
import { deleteShared, markGlobal, SaveError, saveShared, type Shared, SIGN_IN_URL } from "./sharedThemes";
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

export interface MyThemesProps {
    /** The heading colors in use; "" for the default. */
    value: string;
    onApply: (value: string) => void;
    /** Called once a theme is deleted, to turn everything white. */
    onDelete: () => void;
    /** The themes every device shows, and which of them is marked "G". */
    shared: Shared;
    onShared: (shared: Shared) => void;
    /** Takes up the "G" theme's colors, which this device then follows. */
    onGlobal: (value: string) => void;
}

interface Row {
    name: string;
    value: string;
    /** Set for a theme kept in the database. */
    id?: number;
}

/** Why a change for every device didn't go through. */
function reason(error: unknown) {
    const status = error instanceof SaveError ? error.status : 0;

    if (status === 401) {
        return (
            <>
                <a href={SIGN_IN_URL}>Sign in with GitHub</a> to change themes for all devices.
            </>
        );
    }

    return status === 403
        ? "Only the site’s owner can change themes for all devices."
        : status === 409
          ? "That name is taken."
          : "Couldn’t save for all devices. The themes service isn’t answering; try again later.";
}

/**
 * The reader's saved themes, kept on this device ("Local") or in the database for every device ("Global"): a drop-down
 * whose rows are painted in their own colors (a browser's own list can't be), with the "G" mark of the default theme,
 * which stands first; a button that deletes the one picked, and one that saves the colors in use.
 */
export function MyThemes({ value, onApply, onDelete, shared, onShared, onGlobal }: MyThemesProps) {
    const [local, setLocal] = useState(readSaved);
    const [open, setOpen] = useState(false);
    const [asking, setAsking] = useState<"delete" | "save" | null>(null);
    const [name, setName] = useState("");
    const [everywhere, setEverywhere] = useState(false);
    const [problem, setProblem] = useState<unknown>(null);
    const [busy, setBusy] = useState(false);
    const listId = useId();
    const radios = useId();

    // The "G" theme first, then the others A to Z.
    const rows: Row[] = [...shared.themes, ...local].sort(
        (a: Row, b: Row) =>
            Number(b.id === shared.global && b.id !== undefined) - Number(a.id === shared.global && a.id !== undefined) ||
            a.name.localeCompare(b.name),
    );

    const picked = rows.find((each) => each.value === value);
    const typed = name.trim();
    const taken = rows.some((each) => each.name.toLowerCase() === typed.toLowerCase());

    function keep(next: Saved[]) {
        setLocal(next);
        store(KEY, JSON.stringify(next));
    }

    /** Runs a change to the database, and says why where it is refused. */
    async function change(run: () => Promise<void>) {
        setBusy(true);
        setProblem(null);

        try {
            await run();
        } catch (error) {
            setProblem(error);
        } finally {
            setBusy(false);
        }
    }

    function save() {
        if (!everywhere) {
            keep([...local, { name: typed, value }]);
            setName("");
            setAsking(null);
            return;
        }

        void change(async () => {
            const saved = await saveShared(typed, value);
            onShared({ ...shared, themes: [...shared.themes, saved] });
            setName("");
            setAsking(null);
        });
    }

    /** Marks a theme "G", first moving one kept on this device to the database. */
    function mark(row: Row) {
        void change(async () => {
            let { themes } = shared;
            let id = row.id;

            if (id === undefined) {
                const saved = await saveShared(row.name, row.value);
                id = saved.id;
                themes = [...themes, saved];
                keep(local.filter((each) => each.name !== row.name));
                onShared({ ...shared, themes });
            }

            await markGlobal(id);
            onShared({ themes, global: id });
            onGlobal(themes.find((theme) => theme.id === id)!.value);
        });
    }

    function remove(row: Row) {
        const done = () => {
            setAsking(null);
            setOpen(false);
            onDelete();
        };

        if (row.id === undefined) {
            keep(local.filter((each) => each.name !== row.name));
            done();
            return;
        }

        const { id } = row;

        void change(async () => {
            await deleteShared(id);
            onShared({
                themes: shared.themes.filter((theme) => theme.id !== id),
                global: shared.global === id ? null : shared.global,
            });
            done();
        });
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
                        disabled={rows.length === 0}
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
                        {rows.map((each) => {
                            const global = each.id !== undefined && each.id === shared.global;

                            return (
                                <li key={each.name}>
                                    <button
                                        type="button"
                                        aria-pressed={each.value === value}
                                        style={{ background: sampleGradient(each.value) }}
                                        onClick={() => {
                                            setOpen(false);
                                            setAsking(null);
                                            (global ? onGlobal : onApply)(each.value);
                                        }}
                                    >
                                        <span>{each.name}</span>
                                    </button>
                                    <label className="my-themes-global">
                                        G
                                        <input
                                            type="radio"
                                            name={`${radios}global`}
                                            aria-label={`${each.name}: global theme`}
                                            checked={global}
                                            disabled={busy}
                                            onChange={() => mark(each)}
                                        />
                                    </label>
                                </li>
                            );
                        })}
                    </ul>
                )}
                {asking === "delete" && picked ? (
                    <div className="my-themes-row" role="group" aria-label={`Delete ${picked.name}?`}>
                        <span className="my-themes-ask">
                            Delete “{picked.name}”{picked.id !== undefined && " on all devices"}?
                        </span>
                        <button type="button" className="reset-button" disabled={busy} onClick={() => remove(picked)}>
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
                            if (typed && !taken && !busy) {
                                save();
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
                        <button type="submit" className="reset-button" disabled={!typed || taken || busy}>
                            Save
                        </button>
                    </form>
                ) : null}
                <div className="my-themes-save">
                    <button type="button" className="reset-button" disabled={!value} onClick={() => setAsking("save")}>
                        Save as theme
                    </button>
                    <div className="my-themes-where" role="radiogroup" aria-label="Where to save">
                        {[false, true].map((all) => (
                            <label key={String(all)}>
                                <input
                                    type="radio"
                                    name={`${radios}where`}
                                    checked={everywhere === all}
                                    onChange={() => setEverywhere(all)}
                                />
                                {all ? "Global" : "Local"}
                            </label>
                        ))}
                    </div>
                </div>
                {asking === "save" && taken && (
                    <p className="head-note" role="status">
                        That name is taken.
                    </p>
                )}
                {problem !== null && (
                    <p className="head-warning" role="alert">
                        {reason(problem)}
                    </p>
                )}
            </div>
        </Tag>
    );
}
