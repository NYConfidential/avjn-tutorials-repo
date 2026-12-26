import "./search.css";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { FilterChoice, FilterGroup } from "../../components/searchBox/FilterChoice";
import { FilterDropdowns } from "../../components/searchBox/FilterDropdowns";
import { SearchBox } from "../../components/searchBox/SearchBox";
import { Tag } from "../../components/Tag";
import { LevelLabel } from "../curriculum/LevelLabel";
import { levelPath } from "../curriculum/levelLabels";
import { MIN_LENGTH } from "./matcher";
import {
    optionsChanged,
    queryChanged,
    saveSearchOptions,
    SEARCH_INPUT_ID,
    searchClosed,
    type SearchOptions,
    type WordPart,
} from "./searchSlice";
import type { MenuSearch } from "./useMenuSearch";
import type { ReactNode } from "react";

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

/** The tutorial's search above the contents menu: what is typed, how it matches and where it looks. */
export function SearchPanel({ search, footer }: { search: MenuSearch; footer?: ReactNode }) {
    const dispatch = useAppDispatch();
    const query = useAppSelector((state) => state.search.query);
    const options = useAppSelector((state) => state.search.options);
    const { hits, index, error } = search;
    const current = hits[index];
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

    function status(): string {
        if (error) {
            return error;
        }

        if (!search.active) {
            return `Type ${MIN_LENGTH} or more characters.`;
        }

        if (!hits.length) {
            return search.loading ? "Searching…" : "No matches.";
        }

        return `${index + 1} of ${hits.length}`;
    }

    return (
        <Tag name="SearchPanel">
            <SearchBox
                title="Search"
                label="Search this tutorial"
                inputId={SEARCH_INPUT_ID}
                value={query}
                onChange={(value) => dispatch(queryChanged(value))}
                onClose={() => dispatch(searchClosed())}
                onStep={search.step}
                canStep={hits.length > 0}
                status={
                    <>
                        {status()}
                        {current && (
                            <span className="search-where" title={levelPath(current.id)}>
                                {" "}
                                <LevelLabel id={current.id} variant="path" />
                            </span>
                        )}
                    </>
                }
                notes={
                    <>
                        {search.loading > 0 && (
                            <p className="searchbox-note">
                                Loading lessons… {search.total - search.loading} of {search.total}
                            </p>
                        )}
                        {search.failed > 0 && (
                            <p className="searchbox-note">Some files didn't load, so matches may be missing.</p>
                        )}
                    </>
                }
                footer={footer}
            >
                <Tag name="SearchFilters">
                    <FilterDropdowns
                        filters={[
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
                                            onChange={(on) =>
                                                change({ areas: { text: on, types: on, quizzes: on, interview: on }, code: on })
                                            }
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
                        ]}
                    />
                </Tag>
            </SearchBox>
        </Tag>
    );
}
