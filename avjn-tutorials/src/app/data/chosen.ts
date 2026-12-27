/** A content file as the reader's chosen source has it: the site's file, or the API with the file to fall back on. */
import { fetchJson } from "../content";
import { apiChosen } from "./source";

export async function fetchChosen<T>(file: string): Promise<T> {
    if (!apiChosen()) {
        return fetchJson<T>(file);
    }

    // Loaded only when the reader chose the API, so the first screen doesn't carry it.
    const { fetchFromApi } = await import("./fromApi");
    return fetchFromApi<T>(file);
}
