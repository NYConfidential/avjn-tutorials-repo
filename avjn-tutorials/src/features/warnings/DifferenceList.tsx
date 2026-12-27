import type { Curriculum } from "../../types/curriculum";
import type { DatabaseFiles } from "./checkSync";
import { differences } from "./differences";
import { useEffect, useState } from "react";

/** Which of one tutorial's files the database is behind on. */
export function DifferenceList({ id, database }: { id: string; database: DatabaseFiles | undefined }) {
    const [curriculum, setCurriculum] = useState<Curriculum | "failed" | null>(null);

    useEffect(() => {
        fetch(`${import.meta.env.BASE_URL}content/${id}/curriculum.json`)
            .then((response) => (response.ok ? (response.json() as Promise<Curriculum>) : Promise.reject(new Error())))
            .then(setCurriculum, () => setCurriculum("failed"));
    }, [id]);

    if (database === undefined) {
        return <p>The list of changed files isn't available yet.</p>;
    }

    if (database === null) {
        return <p>No file details are saved yet. Run the sync once to get them.</p>;
    }

    if (database === "no-tutorial") {
        return <p>This tutorial isn't in the database yet.</p>;
    }

    if (curriculum === null) {
        return <p>Comparing…</p>;
    }

    if (curriculum === "failed") {
        return <p>The course outline didn't load, so the changes can't be named.</p>;
    }

    const lines = differences(id, __CONTENT_FILES__[id], database, curriculum);

    return (
        <ul className="warnings-changes">
            {lines.map((line) => (
                <li key={line}>{line}</li>
            ))}
        </ul>
    );
}
