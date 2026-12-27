import type { Tutorial } from "../tutorials";

/** What the front page shows of a tutorial. */
export type ListedTutorial = Pick<Tutorial, "id" | "title" | "description"> & {
    /** From the API only: the fingerprint of the files the database was last filled from, null if it never was. */
    contentHash?: string | null;
};
