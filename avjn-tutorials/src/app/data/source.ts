import { readStored, store } from "../storage";
import { TUTORIALS } from "../tutorials";

/**
 * Where content comes from: the API, which reads the database (the default), or the site's JSON files (static). The front
 * page's switch sets it, and the browser keeps it for the tutorials' pages. json.ts and api.ts do the loading.
 */

/**
 * The reader's choice, "api" or "static", kept in this browser once they make one. The older "tutorial:source" key isn't
 * read: it was written as "static" on every visit, so it doesn't show a choice.
 */
const STORAGE_KEY = "tutorial:data-source";
/** The same choice in the address, "?source=api" or "?source=static", which wins over the kept one. */
const PARAM = "source";

export function apiChosen(): boolean {
    const params = new URLSearchParams(window.location.search);
    if (TUTORIALS.some((entry) => entry.staticOnly && entry.id === params.get("tutorial"))) {
        return false;
    }

    const asked = params.get(PARAM);

    if (asked === "api" || asked === "static") {
        store(STORAGE_KEY, asked);
        return asked === "api";
    }

    return readStored(STORAGE_KEY) !== "static";
}

/** Keeps the reader's choice and makes the address agree, without loading the page again. */
export function chooseSource(useApi: boolean) {
    const address = new URL(window.location.href);

    if (useApi) {
        address.searchParams.delete(PARAM);
    } else {
        address.searchParams.set(PARAM, "static");
    }

    window.history.replaceState(window.history.state, "", address);
    store(STORAGE_KEY, useApi ? "api" : "static");
}
