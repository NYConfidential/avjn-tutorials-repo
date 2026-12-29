import { Tag } from "../Tag";

interface SwatchProps {
    name: string;
    /** What a kept order knows it by, where it can be moved. */
    id?: string;
    /** Whether the name is written under the color, not only read out and shown on hover. */
    titled?: boolean;
    pressed?: boolean;
    /** Lifted while it is being moved to another place. */
    dragged?: boolean;
    color: string;
    onClick: () => void;
}

export function Swatch({ id, name, titled, pressed, dragged, color, onClick }: SwatchProps) {
    return (
        <Tag name="Swatch">
            <button
                type="button"
                className="reset-button"
                aria-label={name}
                title={name}
                aria-pressed={pressed}
                data-item={id}
                data-dragged={dragged || undefined}
                onClick={onClick}
            >
                <span aria-hidden="true" style={{ background: color }} />
                {titled && name}
            </button>
        </Tag>
    );
}
