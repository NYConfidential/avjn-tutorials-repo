/** What ends a lesson's or topic's page: when its code was last checked, and the way to the next page. */
import type { Page } from "../outline/pages";
import { PageCheck } from "./PageCheck";
import { PageNav } from "./PageNav";

export function PageEnd({ page, onPick }: { page: Page; onPick: () => void }) {
    return (
        <>
            <PageCheck page={page} />
            <PageNav current={page} onPick={onPick} />
        </>
    );
}
