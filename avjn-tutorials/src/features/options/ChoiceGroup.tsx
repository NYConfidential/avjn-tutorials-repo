import { Tag } from "../../components/Tag";
import { CustomMark } from "./CustomMark";
import { type ReactNode, useId } from "react";

interface Props<T extends string> {
    /** The field's name in data-component. */
    name: string;
    legend: string;
    values: readonly T[];
    value: T;
    /** The default, which anything else is marked as differing from. */
    usual: T;
    label: (value: T) => string;
    onChange: (value: T) => void;
    /** The closed description, above the choices. */
    children?: ReactNode;
}

/** One setting picked from a few, listed one under the other. */
export function ChoiceGroup<T extends string>({ name, legend, values, value, usual, label, onChange, children }: Props<T>) {
    const id = useId();

    return (
        <Tag name={name}>
            <fieldset className="field code-lines-options">
                <legend>{legend}</legend>
                {children}
                {value !== usual && (
                    <div className="choice-source">
                        <CustomMark />
                    </div>
                )}
                {values.map((option) => (
                    <label key={option} className="choice">
                        <input
                            type="radio"
                            name={id}
                            value={option}
                            checked={value === option}
                            onChange={() => onChange(option)}
                        />
                        <span>{label(option)}</span>
                    </label>
                ))}
            </fieldset>
        </Tag>
    );
}
