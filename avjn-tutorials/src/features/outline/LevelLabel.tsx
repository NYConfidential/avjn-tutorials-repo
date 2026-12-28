import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Tag } from "../../components/Tag";
import { assessmentKindOf } from "../../types/assessment";
import { menuRevealRequested } from "../curriculum/curriculumSlice";
import { levelLabel, levelPath, levelPathTitle } from "./levelLabels";

interface Props {
    id: string;
    /** "own" shows only the node's label (s1); "path" shows the whole path (M13 L5 T2 S1 s1). */
    variant?: "own" | "path";
    /** Makes the tag a button that shows its item in the contents menu, for the headings on a page. */
    reveal?: boolean;
    /** While the menu shows a search, the badge says how many matches are in its item. */
    counted?: boolean;
}

// Loaded apart from the first screen's styles, which are at their limit.
void import("./levelMenu.css");

/** A small tag such as "L5" or "s1"; hovering it shows the full path. */
export function LevelLabel({ id, variant = "own", reveal = false, counted }: Props) {
    const dispatch = useAppDispatch();
    const path = levelPath(id);
    const kind = assessmentKindOf(id);
    const className = kind ? `level-label level-${kind}` : "level-label";
    const count = useAppSelector((state) => counted && state.search.totals[id]?.count);
    const own = variant === "own" ? levelLabel(id) : path;
    const text = count ? `${own} (${count})` : own;
    const spelled = levelPathTitle(id);
    const level = kind ? undefined : id.split(".").length;

    if (!reveal) {
        return (
            <Tag name="LevelLabel">
                <span
                    className={className}
                    data-level={level}
                    // A label such as "s2.10" needs a wider badge in the menu, with or without a count.
                    data-long={own.length > 4 || undefined}
                    data-path={variant === "path" || undefined}
                    title={`${path} — ${spelled}`}
                >
                    {own}
                    {/* In the menu the count is small and inside the badge, which keeps its width. */}
                    {count ? <span className="level-count"> {count}</span> : null}
                </span>
            </Tag>
        );
    }

    return (
        <Tag name="LevelLabel">
            <button
                type="button"
                className={`${className} level-link level-menu`}
                data-level={level}
                data-path={variant === "path" || undefined}
                aria-label={`${text}: show ${spelled} in the contents menu`}
                title={`${path} — ${spelled}. Show it in the contents menu.`}
                onClick={() => dispatch(menuRevealRequested(id))}
            >
                {text}
            </button>
        </Tag>
    );
}
