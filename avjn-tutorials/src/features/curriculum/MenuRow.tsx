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

/** What a row of the contents menu shows after its arrow: the badge, with the count of search matches, and the name. */
export function MenuRow({ item, hit, matcher }: MenuRowProps) {
    return (
        <>
            <LevelLabel id={item.id} counted />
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
