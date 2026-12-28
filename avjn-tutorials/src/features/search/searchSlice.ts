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
    titles: boolean;
    areas: Record<SearchArea, boolean>;
    /** Code examples, exercise code and the code in questions. */
    code: boolean;
    regex: boolean;
}

/** An item's matches with those of everything under it, and whether any are outside quizzes and interview questions. */
export type Totals = Record<string, { count: number; onPage: boolean }>;

export interface SearchState {
    open: boolean;
    scope: SearchScope;
    /** The page search was opened by a tap on a result in the menu, which goes on showing the results. */
    fromMenu: boolean;
    /** The menu item whose first match the page search has still to go to. */
    start: string | null;
    /** "Elsewhere" was tapped, and the menu has still to show its first match. */
    toFirst: boolean;
    /** How many matches there are outside the open page. */
    elsewhere: number;
    /** By item id, while the menu shows a search. */
    totals: Totals;
    query: string;
    options: SearchOptions;
}

export const DEFAULT_OPTIONS: SearchOptions = {
    matchCase: false,
    part: "contains",
    match: "phrase",
    titles: true,
    areas: { text: true, types: true, quizzes: true, interview: true },
    code: true,
    regex: false,
};

const STORAGE_KEY = "csharp-tutorial:search-options:v2";
const V1_STORAGE_KEY = "csharp-tutorial:search-options";

/** The choices kept for the next visit. Look in isn't one: every visit starts with all of it ticked. */
const KEPT = ["matchCase", "part", "match", "regex"] as const;

type SavedOptions = Partial<SearchOptions> & { wholeWord?: boolean };

function keptOf(saved: SavedOptions): Partial<SearchOptions> {
    return Object.fromEntries(KEPT.filter((key) => saved[key] !== undefined).map((key) => [key, saved[key]]));
}

/** The first version's choices carry over. */
function fromV1(): SavedOptions {
    const { matchCase, match, regex, wholeWord } = JSON.parse(localStorage.getItem(V1_STORAGE_KEY) ?? "{}") as SavedOptions;
    return { matchCase, match, regex, part: wholeWord ? "word" : undefined };
}

function loadOptions(): SearchOptions {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const saved = stored ? (JSON.parse(stored) as SavedOptions) : fromV1();
        return { ...DEFAULT_OPTIONS, ...keptOf(saved) };
    } catch {
        return DEFAULT_OPTIONS;
    }
}

/** Keeps the matching choices for the next visit; the typed text and Look in aren't kept. */
export function saveSearchOptions(options: SearchOptions): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(keptOf(options)));
    } catch {
        // Storage can be unavailable (private mode); the options then last only for this visit.
    }
}

/** With every Look in box unticked there is nowhere to search. */
export function nothingPicked({ titles, code, areas }: SearchOptions): boolean {
    return !titles && !code && !Object.values(areas).some(Boolean);
}

export const NOTHING_PICKED = "Search is not complete: tick at least one place under Look in.";

const searchSlice = createSlice({
    name: "search",
    initialState: (): SearchState => ({
        open: false,
        scope: "all",
        fromMenu: false,
        start: null,
        toFirst: false,
        elsewhere: 0,
        totals: {},
        query: "",
        options: loadOptions(),
    }),
    reducers: {
        searchOpened(state, action: PayloadAction<SearchScope>) {
            state.open = true;
            state.scope = action.payload;
            state.fromMenu = false;
            state.start = null;
            state.toFirst = false;
        },
        elsewhereOpened(state) {
            state.open = true;
            state.scope = "all";
            state.fromMenu = false;
            state.start = null;
            state.toFirst = true;
        },
        firstShown(state) {
            state.toFirst = false;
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
        matchesTotalled(state, action: PayloadAction<Totals>) {
            state.totals = action.payload;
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
            state.toFirst = false;
        },
        optionsChanged(state, action: PayloadAction<SearchOptions>) {
            state.options = action.payload;
        },
    },
});

export const {
    searchOpened,
    searchClosed,
    queryChanged,
    optionsChanged,
    resultOpened,
    startReached,
    elsewhereOpened,
    firstShown,
    elsewhereCounted,
    matchesTotalled,
} = searchSlice.actions;
export default searchSlice.reducer;
