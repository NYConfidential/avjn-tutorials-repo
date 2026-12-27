/** Set at build time in vite.config.ts. */
declare const __APP_VERSION__: string;
/** The build time as a UTC ISO string, set in vite.config.ts. */
declare const __BUILD_TIME__: string;
/** Each tutorial's fingerprint over its JSON files, made by scripts/content-hash.mjs. */
declare const __CONTENT_HASHES__: Record<string, string>;
/** Each tutorial's files and their hashes, from the same script. */
declare const __CONTENT_FILES__: Record<string, Record<string, string>>;
