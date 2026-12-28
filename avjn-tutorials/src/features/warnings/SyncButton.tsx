import { SIGN_OUT_URL, signedInName } from "../usage/owner";
import { askApi } from "./checkSync";
import { type ReactNode, useEffect, useState } from "react";

/** Comes back to the front page, where the warning is. */
const SIGN_IN_URL = "/.auth/login/github?post_login_redirect_uri=%2F";
export const POLL_MS = 5000;

type State =
    | { kind: "idle" }
    | { kind: "starting" }
    | { kind: "running"; run: number; url: string }
    | { kind: "done" }
    | { kind: "signedOut" }
    | { kind: "notAllowed"; name?: string }
    | { kind: "notSetUp" }
    | { kind: "failed"; message: string; url?: string };

/** What /api/sync answers (api/src/functions/sync.js). */
interface Answer {
    missing?: string[];
    error?: string;
    run?: number;
    url?: string;
    status?: string;
    conclusion?: string | null;
}

/** The run on its way, so that a window closed and opened again goes on watching it instead of starting another. */
let current: { run: number; url: string } | null = null;

async function call(query: string, method: "GET" | "POST"): Promise<Answer | State> {
    const response = await fetch(`/api/sync${query}`, { method, cache: "no-store" });
    // Static Web Apps answers 401 itself when nobody is signed in.
    if (response.status === 401) return { kind: "signedOut" };
    if (response.status === 403) return { kind: "notAllowed", name: await signedInName() };

    const body = (await response.json().catch(() => null)) as Answer | null;
    if (!response.ok || !body) {
        return { kind: "failed", message: body?.error ?? "Syncing only works on the deployed site." };
    }
    return body.missing ? { kind: "notSetUp" } : body;
}

/** Brings the database up to date with the files, for the owner only, and says how it went. */
export function SyncButton({ behind }: { behind: boolean }) {
    const [state, setState] = useState<State>(() => (current ? { kind: "running", ...current } : { kind: "idle" }));

    useEffect(() => {
        if (state.kind !== "running") return;
        let left = false;
        let timer = 0;

        async function watch(run: number, url: string) {
            // A missed answer is asked for again; the run goes on either way.
            const answer = await call(`?run=${run}`, "GET").catch(() => null);
            if (left) return;

            if (answer && "kind" in answer) {
                current = null;
                setState(answer.kind === "failed" ? { ...answer, url } : answer);
            } else if (answer?.status !== "completed") {
                timer = window.setTimeout(() => void watch(run, url), POLL_MS);
            } else {
                current = null;
                if (answer.conclusion !== "success") {
                    setState({ kind: "failed", message: "The sync didn't finish.", url });
                    return;
                }
                // The signs go once the API says the database matches. It has just restarted, so this takes a while.
                await askApi().catch(() => null);
                if (!left) setState({ kind: "done" });
            }
        }

        void watch(state.run, state.url);
        return () => {
            left = true;
            window.clearTimeout(timer);
        };
    }, [state]);

    async function start() {
        setState({ kind: "starting" });
        try {
            const answer = await call("", "POST");
            if ("kind" in answer) {
                setState(answer);
            } else {
                current = { run: answer.run!, url: answer.url! };
                setState({ kind: "running", ...current });
            }
        } catch {
            setState({ kind: "failed", message: "You may be offline." });
        }
    }

    const busy = state.kind === "starting" || state.kind === "running";

    const messages: Record<State["kind"], ReactNode> = {
        idle: null,
        starting: "Starting…",
        running: "Syncing… This takes a minute or two.",
        done: behind
            ? "Synced, but this page still sees a difference. Reload it in a few minutes."
            : "Synced. The database matches the files.",
        signedOut: (
            <>
                Only the owner can sync. <a href={SIGN_IN_URL}>Sign in with GitHub</a>
            </>
        ),
        notAllowed: state.kind === "notAllowed" && (
            <>
                {state.name ?? "This account"} can't sync. <a href={SIGN_OUT_URL}>Sign out</a>
            </>
        ),
        notSetUp: "Not set up yet: GITHUB_SYNC_TOKEN is missing.",
        failed: state.kind === "failed" && (
            <>
                {state.message}{" "}
                {state.url && (
                    <a href={state.url} target="_blank" rel="noreferrer">
                        See the run
                    </a>
                )}
            </>
        ),
    };

    return (
        <div className="warnings-sync">
            <p role="status">{messages[state.kind]}</p>
            {(behind || busy) && state.kind !== "done" && (
                <button type="button" className="reset-button primary" disabled={busy} onClick={() => void start()}>
                    Sync now
                </button>
            )}
        </div>
    );
}
