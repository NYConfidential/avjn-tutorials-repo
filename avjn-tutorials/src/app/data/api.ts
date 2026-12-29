/** Loading from the API, which reads the database. json.ts loads the same things from the site's files. */
import type { Curriculum } from "../../types/curriculum";
import { tutorial } from "../tutorials";
import { startWaiting, usingStatic } from "./apiWait";
import type { ListedTutorial } from "./types";

export const API_URL = "https://avjn-tutorials-api-fsa9c5ckbdgmeeez.centralus-01.azurewebsites.net/api";
/** The free web app and database both sleep when unused, and waking them can take over a minute. */
const PATIENT_TIMEOUT_MS = 120_000;
/** After no answer, a server error or "too many calls", the files are used for this long without asking. */
export const PAUSE_MS = 60_000;
/** The most calls on their way at once. A call's wait starts when it is sent, not while it waits its turn. */
export const AT_ONCE = 6;

let pausedUntil = 0;
let sending = 0;
const waiting: (() => void)[] = [];

async function takeTurn(): Promise<void> {
    if (sending < AT_ONCE) {
        sending += 1;
        return;
    }

    await new Promise<void>((resolve) => waiting.push(resolve));
}

/** Hands the turn to the next call in line, if there is one. */
function passTurn() {
    const next = waiting.shift();

    if (next) {
        next();
    } else {
        sending -= 1;
    }
}

async function request<T>(path: string, signal: AbortSignal): Promise<T> {
    const response = await fetch(`${API_URL}/${path}`, { signal });

    if (!response.ok) {
        throw Object.assign(new Error(`The API answered HTTP ${response.status} for ${path}`), { status: response.status });
    }

    return (await response.json()) as T;
}

/** Whether a failure says the API can't serve for now, rather than that it lacks this one thing. */
function unavailable(error: unknown): boolean {
    const status = (error as { status?: number }).status;
    return status === undefined || status === 429 || status >= 500;
}

/**
 * A call a reader is waiting for: in turn, for as long as the reader cares to wait (see apiWait.ts), and not at all
 * during a pause or once the reader chose the static files.
 */
async function getFromApi<T>(path: string, cancel?: AbortSignal): Promise<T> {
    await takeTurn();

    try {
        if (usingStatic()) {
            throw new Error(`Not asking the API for ${path}: the static files were chosen`);
        }

        if (Date.now() < pausedUntil) {
            throw new Error(`Not asking the API for ${path}: it failed less than a minute ago`);
        }

        const givenUp = new AbortController();
        const done = startWaiting(() => givenUp.abort());
        let answered = false;

        try {
            const answer = await request<T>(path, cancel ? AbortSignal.any([cancel, givenUp.signal]) : givenUp.signal);
            answered = true;
            return answer;
        } finally {
            done(answered);
        }
    } catch (error) {
        if (Date.now() >= pausedUntil && !usingStatic() && !cancel?.aborted && unavailable(error)) {
            pausedUntil = Date.now() + PAUSE_MS;
        }

        throw error;
    } finally {
        passTurn();
    }
}

export function loadTutorialListFromApi(cancel: AbortSignal): Promise<ListedTutorial[]> {
    return getFromApi<ListedTutorial[]>("tutorials", cancel);
}

/**
 * The same list for the front page's out-of-sync check, which no reader waits for: it sits out a sleeping database,
 * so that its warnings aren't missed.
 */
export function loadTutorialListPatiently(): Promise<ListedTutorial[]> {
    return request<ListedTutorial[]>("tutorials", AbortSignal.timeout(PATIENT_TIMEOUT_MS));
}

/** The open tutorial's modules, with their lessons and topics. */
export function loadCurriculumFromApi(): Promise<Curriculum> {
    return getFromApi<Curriculum>(`tutorials/${tutorial.id}/curriculum`);
}

/** One of the open tutorial's other parts, such as "lessons/2", "quizzes/2" or "types", shaped like its file. */
export function loadPartFromApi<T>(part: string): Promise<T> {
    return getFromApi<T>(`tutorials/${tutorial.id}/${part}`);
}
