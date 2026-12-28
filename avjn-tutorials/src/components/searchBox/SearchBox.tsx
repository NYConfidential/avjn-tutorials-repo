import "./searchBox.css";
import { isPhone, PHONE_QUERY } from "../../app/screen";
import { Tag } from "../Tag";
import { type ReactNode, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

function onPhoneChange(listener: () => void) {
    const query = window.matchMedia(PHONE_QUERY);
    query.addEventListener("change", listener);
    return () => query.removeEventListener("change", listener);
}

interface SearchAction {
    label: string;
    onClick: () => void;
}

interface SearchBoxProps {
    /** The header's word, such as "Search". */
    title: string;
    /** What is searched, as the box's placeholder and spoken name. */
    label: string;
    inputId: string;
    value: string;
    /** How many characters a search needs. Until then the header asks for them. */
    minLength: number;
    onChange: (value: string) => void;
    onClose: () => void;
    /** The ‹ and › buttons and Enter step through the matches. Using a button closes the options. */
    onStep: (by: 1 | -1) => void;
    canStep: boolean;
    /**
     * Gives the steps a second row: ‹‹‹ and ››› go to the first and last match beside the status, and ‹ › move under
     * them with this button, such as "Elsewhere (8)", between.
     */
    paged?: { between: SearchAction; onFirst: () => void; onLast: () => void; atFirst: boolean; atLast: boolean };
    /** What stops the search from running, shown in a red box. */
    warning?: string;
    /** What stands between ‹ and ›, such as "2 of 9". */
    status: ReactNode;
    /** Short notes under the status. */
    notes?: ReactNode;
    /**
     * A bar that opens and closes the search options, such as FilterDropdowns. It says what is chosen, starts open
     * while the box is empty, and closes when typing starts.
     */
    options?: { summary: string; content: ReactNode };
    /** Buttons that belong to what is searched, at the foot of the card. */
    footer?: ReactNode;
}

/**
 * A bordered search card: a header with Close, the box, ‹ and › with the status between them, the options bar and any
 * footer. All but the footer stays pinned while what is below scrolls; the pinned height is left in --search-height on
 * the card's parent, so the parent can scroll matches clear of it. A tap on the header brings the card to the top.
 *
 * On a phone, once there is enough typed to search, the card saves height: no header or footer, and Close goes beside
 * the box.
 */
export function SearchBox(props: SearchBoxProps) {
    const top = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(() => props.value === "");
    const optionsId = useId();
    const phone = useSyncExternalStore(onPhoneChange, isPhone);
    const short = props.value.trim().length < props.minLength;
    const compact = phone && !short;

    useLayoutEffect(() => {
        const box = top.current;
        const host = box?.parentElement;

        if (!box || !host) {
            return;
        }

        const observer = new ResizeObserver(() => host.style.setProperty("--search-height", `${box.offsetHeight}px`));
        observer.observe(box);

        return () => {
            observer.disconnect();
            host.style.removeProperty("--search-height");
        };
    }, []);

    const close = (
        <Tag name="CloseButton">
            <button type="button" className="searchbox-button searchbox-close" aria-label="Close search" onClick={props.onClose}>
                <svg width="12" height="12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <path d="M1.5 1.5l9 9m0-9-9 9" />
                </svg>
            </button>
        </Tag>
    );

    function use(act: () => void) {
        setOpen(false);
        act();
    }

    const arrow = (tag: string, label: string, glyph: string, act: () => void, off = false) => (
        <Tag name={tag}>
            <button
                type="button"
                className="searchbox-button searchbox-step"
                aria-label={label}
                title={label}
                disabled={!props.canStep || off}
                onClick={() => use(act)}
            >
                <svg
                    width={glyph.length * 8 + 1}
                    height="13"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    {[...glyph].map((sign, i) => (
                        <path
                            key={i}
                            transform={`translate(${i * 8 + 1.5} 1.5)`}
                            d={sign === "‹" ? "M5 0 0 5 5 10" : "M0 0 5 5 0 10"}
                        />
                    ))}
                </svg>
            </button>
        </Tag>
    );

    const { paged } = props;
    const previous = arrow("PreviousButton", "Previous match", "‹", () => props.onStep(-1));
    const next = arrow("NextButton", "Next match", "›", () => props.onStep(1));

    return (
        <>
            <div
                className={compact ? "searchbox-top searchbox-compact" : "searchbox-top"}
                ref={top}
                role="search"
                aria-label={props.label}
            >
                <div className="searchbox-card">
                    {!compact && (
                        <div className="searchbox-head">
                            <button
                                type="button"
                                className="searchbox-title"
                                aria-label={`${props.title}: move to the top`}
                                onClick={() => top.current?.scrollIntoView({ block: "start" })}
                            >
                                {props.title}
                            </button>
                            {close}
                        </div>
                    )}
                    <div className="searchbox-row">
                        <Tag name="SearchInput">
                            <input
                                id={props.inputId}
                                type="search"
                                value={props.value}
                                placeholder={props.label}
                                aria-label={props.label}
                                autoComplete="off"
                                autoCapitalize="none"
                                spellCheck={false}
                                enterKeyHint="next"
                                onChange={(e) => {
                                    setOpen(false);
                                    props.onChange(e.target.value);
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        props.onStep(e.shiftKey ? -1 : 1);
                                    } else if (e.key === "Escape") {
                                        e.preventDefault();

                                        if (props.value) {
                                            props.onChange("");
                                        } else {
                                            props.onClose();
                                        }
                                    }
                                }}
                            />
                        </Tag>
                        {compact && close}
                    </div>
                    <div className="searchbox-info">
                        {paged ? arrow("FirstButton", "First match", "‹‹", paged.onFirst, paged.atFirst) : previous}
                        <Tag name="Status">
                            <p className="searchbox-status" role="status">
                                {short ? (
                                    <span className="searchbox-hint">Type {props.minLength} or more characters.</span>
                                ) : (
                                    props.status
                                )}
                            </p>
                        </Tag>

                        {paged ? arrow("LastButton", "Last match", "››", paged.onLast, paged.atLast) : next}
                        {paged && (
                            <>
                                {previous}
                                <Tag name="ElsewhereButton">
                                    <button type="button" className="searchbox-action" onClick={() => use(paged.between.onClick)}>
                                        {paged.between.label}
                                    </button>
                                </Tag>
                                {next}
                            </>
                        )}
                    </div>
                    {props.notes}
                    {props.warning && (
                        <p className="searchbox-warning" role="alert">
                            {props.warning}
                        </p>
                    )}
                    {props.options && (
                        <>
                            <Tag name="OptionsToggle">
                                <button
                                    type="button"
                                    className="searchbox-toggle"
                                    aria-expanded={open}
                                    aria-controls={open ? optionsId : undefined}
                                    onClick={() => setOpen(!open)}
                                >
                                    <span>Options</span>
                                    <span className="searchbox-summary">{props.options.summary}</span>
                                </button>
                            </Tag>
                            {open && <div id={optionsId}>{props.options.content}</div>}
                        </>
                    )}
                </div>
            </div>
            {props.footer && !compact && (
                <div className="searchbox-rest">
                    <div className="searchbox-foot">{props.footer}</div>
                </div>
            )}
        </>
    );
}
