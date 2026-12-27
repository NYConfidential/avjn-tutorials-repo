/** The browser's storage, which may be full or turned off (private mode): the app then carries on without it. */

export function readStored(key: string, session = false): string | null {
    try {
        return (session ? sessionStorage : localStorage).getItem(key);
    } catch {
        return null;
    }
}

export function store(key: string, value: string, session = false) {
    try {
        (session ? sessionStorage : localStorage).setItem(key, value);
    } catch {
        // The value then lasts only until the page is closed.
    }
}
