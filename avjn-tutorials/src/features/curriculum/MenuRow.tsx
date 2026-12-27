import { breakable } from "../../components/breakable";
import { Tag } from "../../components/Tag";
import { LevelLabel } from "../outline/LevelLabel";
import type { Hit } from "../search/findHits";
import { Highlighted } from "../search/Highlighted";
import type { Matcher } from "../search/matcher";
import type { MenuItem } from "./menuTree";

interface MenuRowProps {
    item: MenuItem;
    /** What the menu search found in this item. */
    hit?: Hit;
    matcher: Matcher | null;
}

/**
 * What a row of the contents menu shows after its arrow: on the left the badge, with the count of search matches under
 * it, and on the right the name, centred on the two.
 */
export function MenuRow({ item, hit, matcher }: MenuRowProps) {
    const badge = <LevelLabel id={item.id} />;

    return (
        <>
            {hit && hit.count > 0 ? (
                <span className="hit-stack">
                    {badge}
                    <span className="hit-count">
                        {hit.named > 0 ? "+" : ""}
                        {hit.count} <span>{hit.count === 1 ? "match" : "matches"}</span>
                    </span>
                </span>
            ) : (
                badge
            )}
            <Tag name="Title">
                <span className="tree-title">
                    {hit?.field === "title" && matcher ? (
                        <Highlighted text={item.title} matcher={matcher} />
                    ) : (
                        breakable(item.title, true)
                    )}
                    {item.soon && <span className="badge">soon</span>}
                </span>
            </Tag>
        </>
    );
}
