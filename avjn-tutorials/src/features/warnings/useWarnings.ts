import { TUTORIALS } from "../../app/tutorials";
import { askApi, keptAnswer, stillGood } from "./checkSync";
import { useEffect, useState } from "react";

export interface Warning {
    id: string;
    title: string;
    text: string;
    /** A command that puts it right. */
    command?: string;
}

function syncWarning(behind: string[]): Warning[] {
    const names = TUTORIALS.filter((t) => behind.includes(t.id)).map((t) => t.title);

    return names.length === 0
        ? []
        : [
              {
                  id: "out-of-sync",
                  title: "JSON files are out of sync",
                  text: `The database is behind the files for: ${names.join(", ")}. In the repository's root folder, run:`,
                  command: 'dotnet run database/sync/Sync.cs -- "avjn-tutorials-sql.database.windows.net"',
              },
          ];
}

/** Everything to warn about now. A new kind of warning is one more list added here. */
export function useWarnings(): Warning[] {
    const [behind, setBehind] = useState(() => keptAnswer()?.behind ?? []);

    useEffect(() => {
        if (stillGood(keptAnswer())) {
            return;
        }

        const left = new AbortController();

        askApi(left.signal).then(
            (answer) => setBehind(answer.behind),
            (error: unknown) => {
                if (!left.signal.aborted) {
                    console.warn("Could not check the database against the files", error);
                }
            },
        );

        return () => left.abort();
    }, []);

    return syncWarning(behind);
}
