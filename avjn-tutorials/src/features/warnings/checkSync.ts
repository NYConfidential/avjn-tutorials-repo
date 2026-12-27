import { loadTutorialListFromApi } from "../../app/data/api";

/** The last answer, kept so the API isn't asked on every visit: asking wakes the free database. */
const STORAGE_KEY = "tutorial:sync-check";
const KEEP_MS = 24 * 60 * 60 * 1000;

export interface SyncAnswer {
    /** When the API answered. */
    at: number;
    /** The files' fingerprints it was compared with; a new version of the files is checked at once. */
    files: string;
    /** The ids of the tutorials whose database copy is behind the files. */
    behind: string[];
}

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

export async function askApi(cancel: AbortSignal): Promise<SyncAnswer> {
    const listed = await loadTutorialListFromApi(cancel);

    // An API that sends no fingerprints at all can't tell, which is not the same as being behind.
    const behind = listed.some((t) => t.contentHash !== undefined)
        ? Object.entries(__CONTENT_HASHES__)
              .filter(([id, hash]) => listed.find((t) => t.id === id)?.contentHash !== hash)
              .map(([id]) => id)
        : [];

    const answer = { at: Date.now(), files: JSON.stringify(__CONTENT_HASHES__), behind };

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(answer));
    } catch {
        // Storage may be full or turned off; the next visit then asks again.
    }

    return answer;
}
