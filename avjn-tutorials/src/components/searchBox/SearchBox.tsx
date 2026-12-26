import "./searchBox.css";
import { Tag } from "../Tag";
import { type ReactNode, useLayoutEffect, useRef } from "react";

interface SearchBoxProps {
    /** The header's word, such as "Search". */
    title: string;
    /** What is searched, as the box's placeholder and spoken name. */
    label: string;
    inputId: string;
    value: string;
    onChange: (value: string) => void;
    onClose: () => void;
    /** Enter and the arrow buttons step through the matches. */
    onStep: (by: 1 | -1) => void;
    canStep: boolean;
    /** The line under the box, such as "2 of 9". */
    status: ReactNode;
    /** Short notes under the status. */
    notes?: ReactNode;
    /** The filters, such as FilterDropdown controls. */
    children?: ReactNode;
    /** Buttons that belong to what is searched, at the foot of the card. */
    footer?: ReactNode;
}

/**
 * A bordered search card: a header with Close, the box with Previous and Next, a status line, then any filters and
 * footer. The header and box stay pinned while what is below them scrolls; their height is left in --search-height
 * on the card's parent, so the parent can scroll matches clear of them.
 */
export function SearchBox(props: SearchBoxProps) {
    const top = useRef<HTMLDivElement>(null);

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

    return (
        <>
            <div className="searchbox-top" ref={top} role="search" aria-label={props.label}>
                <div className="searchbox-card">
                    <div className="searchbox-head">
                        <span className="searchbox-title">{props.title}</span>
                        <Tag name="CloseButton">
                            <button type="button" className="searchbox-button" aria-label="Close search" onClick={props.onClose}>
                                ×
                            </button>
                        </Tag>
                    </div>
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
                                onChange={(e) => props.onChange(e.target.value)}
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
                        <Tag name="PreviousButton">
                            <button
                                type="button"
                                className="searchbox-button"
                                aria-label="Previous match"
                                disabled={!props.canStep}
                                onClick={() => props.onStep(-1)}
                            >
                                ‹
                            </button>
                        </Tag>
                        <Tag name="NextButton">
                            <button
                                type="button"
                                className="searchbox-button"
                                aria-label="Next match"
                                disabled={!props.canStep}
                                onClick={() => props.onStep(1)}
                            >
                                ›
                            </button>
                        </Tag>
                    </div>
                    <Tag name="Status">
                        <p className="searchbox-status" role="status">
                            {props.status}
                        </p>
                    </Tag>
                    {props.notes}
                </div>
            </div>
            <div className="searchbox-rest">
                {props.children}
                {props.footer && <div className="searchbox-foot">{props.footer}</div>}
            </div>
        </>
    );
}
