/** The search panel's state: whether it is open, what is typed and the reader's search options, which are kept. */

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/** What besides the titles a search looks through. */
export type SearchArea = "text" | "types" | "quizzes" | "interview";

/** Where in a word a match may be: anywhere in it, at its start, or all of it. */
export type WordPart = "contains" | "starts" | "word";

/** The id of the search box, which the header's Search button gives the keyboard. */
export const SEARCH_INPUT_ID = "menu-search";

/** The open lesson page only, or the whole tutorial through its contents menu. */
export type SearchScope = "page" | "all";

export interface SearchOptions {
    matchCase: boolean;
    part: WordPart;
    /** The words as typed, or each word wherever it is. */
    match: "phrase" | "any";
    areas: Record<SearchArea, boolean>;
    /** Code examples, exercise code and the code in questions. */
    code: boolean;
    regex: boolean;
}

export interface SearchState {
    open: boolean;
    scope: SearchScope;
    /** The page search was opened by a tap on a result in the menu, which goes on showing the results. */
    fromMenu: boolean;
    /** The menu item whose first match the page search has still to go to. */
    start: string | null;
    /** How many matches there are outside the open page. */
    elsewhere: number;
    query: string;
    options: SearchOptions;
}

export const DEFAULT_OPTIONS: SearchOptions = {
    matchCase: false,
    part: "contains",
    match: "phrase",
    areas: { text: true, types: true, quizzes: true, interview: true },
    code: true,
    regex: false,
};

const STORAGE_KEY = "csharp-tutorial:search-options:v2";
const V1_STORAGE_KEY = "csharp-tutorial:search-options";

type SavedOptions = Partial<SearchOptions> & { wholeWord?: boolean };

/** The first version's choices carry over, except where to look, which now starts as everywhere. */
function fromV1(): SavedOptions {
    const { matchCase, match, regex, wholeWord } = JSON.parse(localStorage.getItem(V1_STORAGE_KEY) ?? "{}") as SavedOptions;
    return JSON.parse(JSON.stringify({ matchCase, match, regex, part: wholeWord ? "word" : undefined })) as SavedOptions;
}

function loadOptions(): SearchOptions {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const saved = stored ? (JSON.parse(stored) as SavedOptions) : fromV1();
        return { ...DEFAULT_OPTIONS, ...saved, areas: { ...DEFAULT_OPTIONS.areas, ...saved.areas } };
    } catch {
        return DEFAULT_OPTIONS;
    }
}

/** Keeps the options for the next visit; the typed text isn't kept. */
export function saveSearchOptions(options: SearchOptions): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(options));
    } catch {
        // Storage can be unavailable (private mode); the options then last only for this visit.
    }
}

const searchSlice = createSlice({
    name: "search",
    initialState: (): SearchState => ({
        open: false,
        scope: "all",
        fromMenu: false,
        start: null,
        elsewhere: 0,
        query: "",
        options: loadOptions(),
    }),
    reducers: {
        searchOpened(state, action: PayloadAction<SearchScope>) {
            state.open = true;
            state.scope = action.payload;
            state.fromMenu = false;
            state.start = null;
        },
        /** A tap on a result in the menu: its page is searched, starting at the tapped item. */
        resultOpened(state, action: PayloadAction<string>) {
            state.scope = "page";
            state.fromMenu = true;
            state.start = action.payload;
        },
        startReached(state) {
            state.start = null;
        },
        elsewhereCounted(state, action: PayloadAction<number>) {
            state.elsewhere = action.payload;
        },
        /** Closing clears what was typed, which puts the menu back as it was. */
        searchClosed(state) {
            state.open = false;
            state.query = "";
            state.fromMenu = false;
            state.start = null;
        },
        queryChanged(state, action: PayloadAction<string>) {
            state.query = action.payload;
            state.start = null;
        },
        optionsChanged(state, action: PayloadAction<SearchOptions>) {
            state.options = action.payload;
        },
    },
});

export const { searchOpened, searchClosed, queryChanged, optionsChanged, resultOpened, startReached, elsewhereCounted } =
    searchSlice.actions;
export default searchSlice.reducer;
