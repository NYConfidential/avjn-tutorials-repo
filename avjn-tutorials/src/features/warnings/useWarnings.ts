import { askApi, keptAnswer, onAnswer, stillGood, type SyncAnswer } from "./checkSync";
import { useEffect, useState } from "react";

export interface Warning {
    id: string;
    title: string;
    /** The ids of the tutorials it is about. */
    tutorials: string[];
    text: string;
    /** A command that puts it right. */
    command?: string;
}

function syncWarnings(behind: string[]): Warning[] {
    return behind.length === 0
        ? []
        : [
              {
                  id: "out-of-sync",
                  title: "JSON files are out of sync",
                  tutorials: behind,
                  text: "The database is behind the files. Press Sync now, or run this in the avjn\u2011tutorials\u2011repo folder, not inside avjn\u2011tutorials:",
                  command: 'dotnet run database/sync/Sync.cs -- "avjn-tutorials-sql.database.windows.net"',
              },
          ];
}

/** Everything to warn about now, and the answer it came from. A new kind of warning is one more list added here. */
export function useWarnings(): { warnings: Warning[]; answer: SyncAnswer | null } {
    const [answer, setAnswer] = useState(keptAnswer);

    // A check made after a sync reaches every sign on the page.
    useEffect(() => onAnswer(setAnswer), []);

    useEffect(() => {
        if (stillGood(keptAnswer())) {
            return;
        }

        let left = false;

        askApi().then(
            (next) => {
                if (!left) {
                    setAnswer(next);
                }
            },
            (error: unknown) => console.warn("Could not check the database against the files", error),
        );

        return () => {
            left = true;
        };
    }, []);

    return { warnings: syncWarnings(answer?.behind ?? []), answer };
}
