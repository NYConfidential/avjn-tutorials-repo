/**
 * One fingerprint per tutorial, over the JSON files the database is filled from. The build puts them in the app, and
 * the database's copy, served by the API, is compared with them. database/sync/Sync.cs must compute it the same way:
 * tutorials.json and every file under public/content/<id>/, named from this app's folder with "/" and sorted
 * ordinally; for each, the line "<path> <SHA-256 of its bytes without any CR>"; then the SHA-256 of those lines.
 * All hashes are lowercase hex.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const APP = join(import.meta.dirname, "..");
const LIST = "src/app/tutorials.json";
const CR = 13;

const sha256 = (data) => createHash("sha256").update(data).digest("hex");

/** @returns {Record<string, Record<string, string>>} each tutorial's id, and each of its files' path and hash */
export function contentFiles() {
    const tutorials = JSON.parse(readFileSync(join(APP, LIST), "utf8"));

    return Object.fromEntries(
        tutorials.map(({ id }) => {
            const folder = join(APP, "public", "content", id);

            const files = readdirSync(folder, { recursive: true, withFileTypes: true })
                .filter((entry) => entry.isFile())
                .map((entry) => relative(APP, join(entry.parentPath, entry.name)).split(sep).join("/"));

            // The default sort compares code units, as C#'s StringComparer.Ordinal does.
            const hashes = [LIST, ...files]
                .sort()
                .map((path) => [path, sha256(readFileSync(join(APP, path)).filter((byte) => byte !== CR))]);

            return [id, Object.fromEntries(hashes)];
        }),
    );
}

/** @returns {Record<string, string>} each tutorial's id and fingerprint */
export function contentHashes() {
    return Object.fromEntries(
        Object.entries(contentFiles()).map(([id, files]) => [
            id,
            sha256(
                Object.entries(files)
                    .map(([path, hash]) => `${path} ${hash}\n`)
                    .join(""),
            ),
        ]),
    );
}
