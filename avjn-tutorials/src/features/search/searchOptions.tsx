import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { FilterChoice, FilterGroup } from "../../components/searchBox/FilterChoice";
import { type Filter, FilterDropdowns } from "../../components/searchBox/FilterDropdowns";
import { Tag } from "../../components/Tag";
import { optionsChanged, saveSearchOptions, type SearchOptions, type SearchScope, type WordPart } from "./searchSlice";

/** Where besides the titles a search can look, in the order they are listed. */
const PLACES = [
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

/** The reader's search options as the card's options bar. A page search has nowhere else to look. */
export function useSearchOptions(scope: SearchScope) {
    const dispatch = useAppDispatch();
    const options = useAppSelector((state) => state.search.options);
    const looks = (place: Place) => (place === "code" ? options.code : options.areas[place]);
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
        change(place === "code" ? { code: on } : { areas: { ...options.areas, [place]: on } });
    }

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
            summary: all ? "All" : `${places.length + 1} of ${PLACES.length + 1}`,
            picked: ["Titles", ...places.map(([, name]) => name)],
            children: (
                <>
                    <FilterChoice
                        checked={all}
                        onChange={(on) => change({ areas: { text: on, types: on, quizzes: on, interview: on }, code: on })}
                    >
                        All
                    </FilterChoice>
                    <FilterChoice checked disabled onChange={() => {}}>
                        Titles
                    </FilterChoice>
                    {PLACES.map(([place, name]) => (
                        <FilterChoice key={place} checked={looks(place)} onChange={(on) => lookIn(place, on)}>
                            {name}
                        </FilterChoice>
                    ))}
                </>
            ),
        },
    ];

    const summary = [
        options.regex ? "Regex" : options.match === "any" ? match : part,
        options.matchCase ? "Case sensitive" : "",
        scope === "page" ? "This page" : all ? "Everywhere" : `${places.length + 1} of ${PLACES.length + 1} places`,
    ]
        .filter(Boolean)
        .join(", ");

    return {
        summary,
        content: (
            <Tag name="SearchFilters">
                <FilterDropdowns filters={scope === "page" ? filters.slice(0, 1) : filters} />
            </Tag>
        ),
    };
}
