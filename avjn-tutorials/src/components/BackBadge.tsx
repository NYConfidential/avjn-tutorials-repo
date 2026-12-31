import { Tag } from "./Tag";

// Its own file of styles, so that the first screen doesn't carry them.
void import("./BackBadge.css");

interface Props {
    /** The badge of the place to go back to, such as "s1". Without it the badge only closes, and reads "Close". */
    to?: string;
    /** Text for a return action whose destination has a name instead of a level badge. */
    label?: string;
    onClick: () => void;
    className?: string;
}

/** The way back, as a badge with a left arrow that stays at the bottom of the screen. */
export function BackBadge({ to, label = "Close", onClick, className }: Props) {
    return (
        <Tag name="BackBadge">
            <button
                type="button"
                className={className ? `back-badge ${className}` : "back-badge"}
                aria-label={to ? `Back to ${to}` : undefined}
                onClick={onClick}
            >
                {to ? (
                    <>
                        <span aria-hidden="true">←</span>
                        {to}
                    </>
                ) : (
                    label
                )}
            </button>
        </Tag>
    );
}
