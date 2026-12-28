import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { FilterChoice, FilterGroup } from "../../components/searchBox/FilterChoice";
import { type Filter, FilterDropdowns } from "../../components/searchBox/FilterDropdowns";
import { Tag } from "../../components/Tag";
import {
    DEFAULT_OPTIONS,
    optionsChanged,
    saveSearchOptions,
    type SearchOptions,
    type SearchScope,
    type WordPart,
} from "./searchSlice";

/** Where a search can look, in the order they are listed. */
const PLACES = [
    ["titles", "Titles"],
    ["text", "Lesson text"],
    ["types", "Type definitions"],
    ["quizzes", "Quizzes"],
    ["interview", "Interview answers"],
    ["code", "Code examples"],
] as const;

type Place = (typeof PLACES)[number][0];

const PARTS: [WordPart, string][] = [
    ["contains", "Contains"],
    ["starts", "Starts with"],
    ["word", "Whole word"],
];

const MATCHES: [SearchOptions["match"], string][] = [
    ["phrase", "Exact phrase"],
    ["any", "Any word"],
];

/** Places a lesson page doesn't have, so only the menu search and "Elsewhere" look there. */
const ELSEWHERE_ONLY: Place[] = ["quizzes", "interview"];

/** The reader's search options as the card's options bar. */
export function useSearchOptions(scope: SearchScope) {
    const dispatch = useAppDispatch();
    const options = useAppSelector((state) => state.search.options);
    const looks = (place: Place) => (place === "code" || place === "titles" ? options[place] : options.areas[place]);
    const places = PLACES.filter(([place]) => looks(place));
    const all = places.length === PLACES.length;
    const part = PARTS.find(([value]) => value === options.part)?.[1] ?? "";
    const match = MATCHES.find(([value]) => value === options.match)?.[1] ?? "";

    function change(changes: Partial<SearchOptions>) {
        const next = { ...options, ...changes };
        saveSearchOptions(next);
        dispatch(optionsChanged(next));
    }

    function lookIn(place: Place, on: boolean) {
        change(place === "code" || place === "titles" ? { [place]: on } : { areas: { ...options.areas, [place]: on } });
    }

    const apart = scope === "page" ? ELSEWHERE_ONLY : [];

    const choice = ([place, name]: (typeof PLACES)[number]) => (
        <FilterChoice key={place} checked={looks(place)} disabled={apart.includes(place)} onChange={(on) => lookIn(place, on)}>
            {name}
        </FilterChoice>
    );

    const filters: Filter[] = [
        {
            name: "Matching",
            summary: options.regex ? "Regex" : part,
            picked: [
                ...(options.regex ? ["Regular expression"] : [part, match]),
                ...(options.matchCase ? ["Case sensitive"] : []),
            ],
            children: (
                <>
                    <FilterGroup>Part of a word</FilterGroup>
                    {PARTS.map(([value, name]) => (
                        <FilterChoice
                            key={value}
                            group="search-part"
                            checked={options.part === value}
                            disabled={options.regex}
                            onChange={() => change({ part: value })}
                        >
                            {name}
                        </FilterChoice>
                    ))}
                    <FilterGroup>Several words</FilterGroup>
                    {MATCHES.map(([value, name]) => (
                        <FilterChoice
                            key={value}
                            group="search-match"
                            checked={options.match === value}
                            disabled={options.regex}
                            onChange={() => change({ match: value })}
                        >
                            {name}
                        </FilterChoice>
                    ))}
                    <FilterGroup>Also</FilterGroup>
                    <FilterChoice checked={options.matchCase} onChange={(matchCase) => change({ matchCase })}>
                        Case sensitive
                    </FilterChoice>
                    <FilterChoice checked={options.regex} onChange={(regex) => change({ regex })}>
                        Regular expression
                    </FilterChoice>
                </>
            ),
        },
        {
            name: "Look in",
            summary: all ? "All" : places.length ? `${places.length} of ${PLACES.length}` : "Nothing",
            picked: places.filter(([place]) => !apart.includes(place)).map(([, name]) => name),
            children: (
                <>
                    <FilterChoice
                        checked={all}
                        onChange={(on) =>
                            change({ titles: on, areas: { text: on, types: on, quizzes: on, interview: on }, code: on })
                        }
                    >
                        All
                    </FilterChoice>
                    {PLACES.filter(([place]) => !apart.includes(place)).map(choice)}
                    {apart.length > 0 && <FilterGroup>Elsewhere only</FilterGroup>}
                    {PLACES.filter(([place]) => apart.includes(place)).map(choice)}
                </>
            ),
        },
    ];

    // One word for the bar, which has no room to list the choices: whether any of them has been changed.
    const unchanged =
        options.matchCase === DEFAULT_OPTIONS.matchCase &&
        options.regex === DEFAULT_OPTIONS.regex &&
        options.part === DEFAULT_OPTIONS.part &&
        options.match === DEFAULT_OPTIONS.match &&
        PLACES.every(([place]) => looks(place));

    return {
        label: scope === "page" ? "Page search options" : "Menu search options",
        summary: unchanged ? "(default)" : "(modified)",
        content: (
            <Tag name="SearchFilters">
                <FilterDropdowns filters={filters} />
            </Tag>
        ),
    };
}
