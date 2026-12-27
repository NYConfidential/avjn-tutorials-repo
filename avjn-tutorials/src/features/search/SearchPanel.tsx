import "./search.css";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { SearchBox } from "../../components/searchBox/SearchBox";
import { Tag } from "../../components/Tag";
import { LevelLabel } from "../curriculum/LevelLabel";
import { levelPath } from "../curriculum/levelLabels";
import { MIN_LENGTH } from "./matcher";
import { useSearchOptions } from "./searchOptions";
import { NOTHING_PICKED, nothingPicked, queryChanged, SEARCH_INPUT_ID, searchClosed } from "./searchSlice";
import type { MenuSearch } from "./useMenuSearch";
import type { ReactNode } from "react";

/** The tutorial's search above the contents menu: what is typed, how it matches and where it looks. */
export function SearchPanel({ search, footer }: { search: MenuSearch; footer?: ReactNode }) {
    const dispatch = useAppDispatch();
    const query = useAppSelector((state) => state.search.query);
    const options = useSearchOptions("all");
    const { hits, index, error } = search;
    const current = hits[index];
    const nothing = useAppSelector((state) => nothingPicked(state.search.options));

    function status(): string {
        if (error) {
            return error;
        }

        if (nothing) {
            return "";
        }

        if (!search.active) {
            return "";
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
                minLength={MIN_LENGTH}
                onChange={(value) => dispatch(queryChanged(value))}
                onClose={() => dispatch(searchClosed())}
                onStep={search.step}
                actions={[
                    { label: "‹ Previous", onClick: () => search.step(-1), disabled: !hits.length },
                    { label: "Next ›", onClick: () => search.step(1), disabled: !hits.length },
                ]}
                warning={nothing ? NOTHING_PICKED : undefined}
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
                options={options}
                footer={footer}
            />
        </Tag>
    );
}
