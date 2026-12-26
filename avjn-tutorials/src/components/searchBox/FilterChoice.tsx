import type { ReactNode } from "react";

interface FilterChoiceProps {
    /** Given for a radio button: the set it is one of. */
    group?: string;
    checked: boolean;
    disabled?: boolean;
    onChange: (checked: boolean) => void;
    children: ReactNode;
}

/** One checkbox or radio button in a filter's drop-down. */
export function FilterChoice({ group, checked, disabled, onChange, children }: FilterChoiceProps) {
    return (
        <label className="searchbox-choice">
            <input
                type={group ? "radio" : "checkbox"}
                name={group}
                checked={checked}
                disabled={disabled}
                onChange={(e) => onChange(e.target.checked)}
            />
            <span>{children}</span>
        </label>
    );
}

/** A heading over the choices that follow it. */
export function FilterGroup({ children }: { children: ReactNode }) {
    return <p className="searchbox-group">{children}</p>;
}
