import { apiChosen } from "../../app/data/source";
import { StatusMessage } from "../../components/StatusMessage";
import { useEffect, useState } from "react";

/** An awake API answers well within this; a longer wait means it is starting up. */
export const WAKING_AFTER_MS = 3000;

/** What a page shows while its module is on the way. */
export function ModuleLoading({ title }: { title: string }) {
    const [slow, setSlow] = useState(false);

    useEffect(() => {
        if (!apiChosen()) {
            return;
        }

        const timer = window.setTimeout(() => setSlow(true), WAKING_AFTER_MS);
        return () => window.clearTimeout(timer);
    }, []);

    return (
        <StatusMessage>
            Loading {title}…{slow && " The server is waking up; after 10 seconds the files are used."}
        </StatusMessage>
    );
}
