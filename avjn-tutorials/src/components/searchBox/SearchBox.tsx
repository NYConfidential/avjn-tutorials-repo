import "./searchBox.css";
import { PHONE_QUERY } from "../../features/layout/useSidebarWidth";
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
    disabled?: boolean;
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
    /** Enter in the box goes to the next match, Shift+Enter to the one before. */
    onStep: (by: 1 | -1) => void;
    /** The two buttons under the status, left and right, such as Previous and Next. Using one closes the options. */
    actions: [SearchAction, SearchAction];
    /** What stops the search from running, shown in a red box. */
    warning?: string;
    /** The line under the box, such as "2 of 9". */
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
 * A bordered search card: a header with Close, the box, a status line, two buttons, the options bar and any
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
    const phone = useSyncExternalStore(onPhoneChange, () => window.matchMedia(PHONE_QUERY).matches);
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
            <button type="button" className="searchbox-button" aria-label="Close search" onClick={props.onClose}>
                ×
            </button>
        </Tag>
    );

    const [left, right] = props.actions;

    const action = (tag: string, { label, onClick, disabled }: SearchAction) => (
        <Tag name={tag}>
            <button type="button" className="searchbox-action" disabled={disabled} onClick={onClick}>
                {label}
            </button>
        </Tag>
    );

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
                                {short && <span className="searchbox-hint">Type {props.minLength} or more characters.</span>}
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
                        <Tag name="Status">
                            <p className="searchbox-status" role="status">
                                {props.status}
                            </p>
                        </Tag>
                    </div>
                    {props.notes}
                    <div className="searchbox-actions" onClickCapture={() => setOpen(false)}>
                        {action("PreviousButton", left)}
                        {action("NextButton", right)}
                    </div>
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
