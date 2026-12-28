import { tutorial } from "../../app/tutorials";
import type { PracticeSubject } from "../../types/practice";
import { useEffect, useState } from "react";

const NONE: PracticeSubject[] = [];
let request: Promise<PracticeSubject[]> | null = null;

/** Only the Claude tutorial has practices. */
export const hasPractices = tutorial.id === "claude";

/**
 * public/practices/claude.json, read once. It stands outside the content folder, which the database is filled from: the
 * practices are always read from this file.
 */
async function fetchSubjects(): Promise<PracticeSubject[]> {
    const response = await fetch(`${import.meta.env.BASE_URL}practices/${tutorial.id}.json`);

    if (!response.ok) {
        throw new Error(`Could not load the practices (HTTP ${response.status})`);
    }

    return ((await response.json()) as { subjects: PracticeSubject[] }).subjects;
}

export function usePractices(): PracticeSubject[] {
    const [subjects, setSubjects] = useState(NONE);

    useEffect(() => {
        let current = true;

        if (hasPractices) {
            request ??= fetchSubjects();
            request.then(
                (loaded) => current && setSubjects(loaded),
                // A later page asks again.
                () => (request = null),
            );
        }

        return () => {
            current = false;
        };
    }, []);

    return subjects;
}
