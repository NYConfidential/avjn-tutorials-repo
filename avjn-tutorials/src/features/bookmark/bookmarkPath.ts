import { ancestorIds } from "../curriculum/menuPaths";
import { levelLabel } from "../outline/levelLabels";

/** "17.1.1.1.3" → "M17 › L1 › T1 › S1 › s1.3". */
export function bookmarkPath(id: string): string {
    return [...ancestorIds(id), id].map(levelLabel).join(" › ");
}
