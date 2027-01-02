import "./discuss.css";
import { readStored, store } from "../../app/storage";
import { uiZoom } from "../../app/uiZoom";
import { Tag } from "../../components/Tag";
import { aiUrl, DISCUSS_AIS, type DiscussAi, readAi, storeAi } from "./ai";
import { type BuiltPrompt, type CodeDiscussMode, DISCUSS_MODES, type DiscussMode, type DiscussModeOption } from "./prompts";
import { type KeyboardEvent, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

const NOTE_KEY = "csharp-tutorial:discuss-note-seen:v1";
const STATUS_MS = 6000;
/** How close the open menu may come to the window's left edge. */
const MENU_EDGE_PX = 8;

function noteSeen(): boolean {
    return readStored(NOTE_KEY) === "1";
}

function markNoteSeen(): void {
    store(NOTE_KEY, "1");
}

interface Props<M extends CodeDiscussMode> {
    /** Builds the prompt and claude.ai link for one mode; called when the menu opens. */
    build: (mode: M) => BuiltPrompt;
    kind: "example" | "exercise" | "question" | "subsection" | "declaration";
    /** What is being discussed, for screen readers, e.g. "Example 2" or "s1". */
    subject: string;
    /** The menu's items; the code-example and lesson-quiz set by default. */
    modes?: DiscussModeOption<M>[];
}

/**
 * A "Discuss" button with a small menu: the AI to use (Claude, ChatGPT or Gemini; the last pick is remembered) and the
 * prompts. Each prompt is a link that opens a new chat in a new tab, with the prompt already in the message box where
 * the AI allows that, and copies the full prompt to the clipboard. The app's own tab stays where it was.
 */
export function DiscussWithClaude<M extends CodeDiscussMode = DiscussMode>({
    build,
    kind,
    subject,
    modes = DISCUSS_MODES as DiscussModeOption<M>[],
}: Props<M>) {
    const [open, setOpen] = useState(false);
    const [status, setStatus] = useState("");
    const [showNote, setShowNote] = useState(() => !noteSeen());
    const rootRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const [ai, setAi] = useState(readAi);
    const menuId = useId();

    // The menu hangs from the button's right edge; on a narrow phone that can push its left side off the screen.
    useLayoutEffect(() => {
        const menu = menuRef.current;

        if (!open || !menu) {
            return;
        }

        const over = MENU_EDGE_PX - menu.getBoundingClientRect().left;

        if (over > 0) {
            menu.style.right = `${-over / uiZoom()}px`;
        }
    }, [open]);

    useEffect(() => {
        if (!open) {
            return;
        }

        function onPointerDown(e: PointerEvent) {
            if (!rootRef.current?.contains(e.target as Node)) {
                setOpen(false);
            }
        }

        rootRef.current?.querySelector<HTMLElement>(".discuss-item")?.focus();
        document.addEventListener("pointerdown", onPointerDown);
        return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [open]);

    useEffect(() => {
        if (!status) {
            return;
        }

        const timer = window.setTimeout(() => setStatus(""), STATUS_MS);
        return () => window.clearTimeout(timer);
    }, [status]);

    function pickAi(id: DiscussAi) {
        storeAi(id);
        setAi(readAi());
    }

    function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
        if (!open) {
            return;
        }

        if (e.key === "Escape") {
            e.preventDefault();
            setOpen(false);
            buttonRef.current?.focus();
            return;
        }

        // On the AI choices the arrows move between the choices, as in any radio group.
        if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !(e.target instanceof HTMLInputElement)) {
            e.preventDefault();
            const items = Array.from(rootRef.current?.querySelectorAll<HTMLElement>(".discuss-item") ?? []);
            const at = items.indexOf(document.activeElement as HTMLElement);
            const next = (at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
            items[next]?.focus();
        }
    }

    function onPick(prompt: BuiltPrompt) {
        // Copy before the new tab takes focus: browsers only let a focused page write to the clipboard.
        const copied = navigator.clipboard?.writeText(prompt.full);
        const opened = `Opened ${ai.name} in a new tab.`;

        const thing =
            kind === "question"
                ? "question"
                : kind === "subsection"
                  ? "subsection's name"
                  : kind === "declaration"
                    ? "type's name"
                    : "code";

        // Without a filled-in message box, the reader has to paste.
        const notCopied = ai.prefills ? opened : `${opened} The prompt could not be copied.`;

        if (copied) {
            copied.then(
                () =>
                    setStatus(
                        !ai.prefills
                            ? `${opened} Copied ${prompt.bare ? `the ${thing}` : "full prompt"}: paste it there.`
                            : prompt.shortened
                              ? kind !== "question"
                                  ? `${opened} The ${thing} was shortened to fit the link: copied ${prompt.bare ? "all of it" : "full prompt"}, paste it there instead.`
                                  : `${opened} The question was too long for the link: copied full prompt, paste it there instead.`
                              : `${opened} ${prompt.bare ? `Copied the ${thing}.` : "Copied full prompt."}`,
                    ),
                () => setStatus(notCopied),
            );
        } else {
            setStatus(notCopied);
        }

        markNoteSeen();
        setShowNote(false);
        setOpen(false);
    }

    return (
        <Tag name="DiscussWithClaude">
            <div className="discuss" ref={rootRef} onKeyDown={onKeyDown}>
                <Tag name="Button">
                    <button
                        ref={buttonRef}
                        type="button"
                        className="discuss-button"
                        aria-expanded={open}
                        aria-controls={menuId}
                        aria-label={`Discuss ${subject} with AI`}
                        title="Discuss with AI"
                        onClick={() => {
                            // Another button may have changed the AI too.
                            setAi(readAi());
                            // Another button may have shown the note and been used since this one mounted.
                            setShowNote(!noteSeen());
                            setOpen((o) => !o);
                        }}
                    >
                        <svg className="discuss-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                            <path d="M4 5h16v11H10l-5 4v-4H4z" />
                        </svg>
                    </button>
                </Tag>
                {open && (
                    <Tag name="Menu">
                        <div className="discuss-menu" id={menuId} ref={menuRef}>
                            <div className="discuss-ais" role="radiogroup" aria-labelledby={`${menuId}-ais`}>
                                <span className="discuss-ais-title" id={`${menuId}-ais`}>
                                    Discuss with
                                </span>
                                <div className="discuss-ais-row">
                                    {DISCUSS_AIS.map(({ id, name }) => (
                                        <label key={id} className="discuss-ai">
                                            <input
                                                type="radio"
                                                name={`${menuId}-ai`}
                                                checked={ai.id === id}
                                                onChange={() => pickAi(id)}
                                            />
                                            <span>{name}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            {!ai.prefills && (
                                <p className="discuss-note">
                                    {ai.name} can't be filled in by a link: the prompt is copied, so paste it there.
                                </p>
                            )}
                            {ai.prefills && showNote && (
                                <p className="discuss-note">
                                    {kind === "subsection"
                                        ? `Opens ${ai.name} in a new tab naming this subsection, and copies the prompt. Its text is not sent.`
                                        : kind === "declaration"
                                          ? `Opens ${ai.name} in a new tab naming this type and subsection, and copies the prompt. The code is not sent.`
                                          : `Opens ${ai.name} in a new tab with this ${kind} filled in, and copies the prompt. Only the lesson content is sent.`}{" "}
                                    This tab stays where it is.
                                </p>
                            )}
                            <ul>
                                {modes.map(({ mode, label, hint }) => {
                                    const prompt = build(mode);
                                    return (
                                        <li key={mode}>
                                            <Tag name="MenuItem">
                                                <a
                                                    className="discuss-item"
                                                    href={aiUrl(ai.id, prompt)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={() => onPick(prompt)}
                                                >
                                                    <span className="discuss-item-label">{label}</span>
                                                    <span className="discuss-item-hint">{hint}</span>
                                                    <span className="visually-hidden"> (opens in a new tab)</span>
                                                </a>
                                            </Tag>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </Tag>
                )}
                <span className="discuss-status" role="status">
                    {status}
                </span>
            </div>
        </Tag>
    );
}
