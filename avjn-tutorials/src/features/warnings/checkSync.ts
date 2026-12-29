import { loadTutorialListPatiently } from "../../app/data/api";
import { TUTORIALS } from "../../app/tutorials";

/** The last answer, kept so the API isn't asked on every visit: asking wakes the free database. */
const STORAGE_KEY = "tutorial:sync-check:2";
const KEEP_MS = 24 * 60 * 60 * 1000;

export interface SyncAnswer {
    /** When the API answered. */
    at: number;
    /** The files' fingerprints it was compared with; a new version of the files is checked at once. */
    files: string;
    /** The ids of the tutorials whose database copy is behind the files. */
    behind: string[];
    /** What the database holds for each of those, where the API said. */
    database: Record<string, DatabaseFiles>;
}

/** The files' hashes as the database saved them, null if it saved none, or "no-tutorial" if it has no such tutorial. */
export type DatabaseFiles = Record<string, string> | null | "no-tutorial";

export function keptAnswer(): SyncAnswer | null {
    try {
        const kept = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as SyncAnswer | null;
        return kept?.files === JSON.stringify(__CONTENT_HASHES__) ? kept : null;
    } catch {
        return null;
    }
}

/** A clean answer holds for a day. A warning is asked about again each time, so it goes as soon as the sync has run. */
export function stillGood(answer: SyncAnswer | null): boolean {
    return answer !== null && answer.behind.length === 0 && Date.now() - answer.at < KEEP_MS;
}

const listeners = new Set<(answer: SyncAnswer) => void>();

/** Calls back with every new answer. Returns what stops it. */
export function onAnswer(listener: (answer: SyncAnswer) => void): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

/** The request on its way, shared by the signs on the page. */
let asking: Promise<SyncAnswer> | null = null;

export function askApi(): Promise<SyncAnswer> {
    asking ??= ask().finally(() => {
        asking = null;
    });
    return asking;
}

async function ask(): Promise<SyncAnswer> {
    // The page's own request: it is left to finish, as its answer is kept.
    const listed = await loadTutorialListPatiently();

    // An API that sends no fingerprints at all can't tell, which is not the same as being behind.
    const behind = listed.some((t) => t.contentHash !== undefined)
        ? Object.entries(__CONTENT_HASHES__)
              .filter(([id]) => !TUTORIALS.some((entry) => entry.id === id && entry.staticOnly))
              .filter(([id, hash]) => listed.find((t) => t.id === id)?.contentHash !== hash)
              .map(([id]) => id)
        : [];

    const database: Record<string, DatabaseFiles> = {};

    for (const id of behind) {
        const found = listed.find((t) => t.id === id);

        if (!found) {
            database[id] = "no-tutorial";
        } else if (found.contentFiles !== undefined) {
            database[id] = found.contentFiles;
        }
    }

    const answer = { at: Date.now(), files: JSON.stringify(__CONTENT_HASHES__), behind, database };

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(answer));
    } catch {
        // Storage may be full or turned off; the next visit then asks again.
    }

    listeners.forEach((listener) => listener(answer));
    return answer;
}
