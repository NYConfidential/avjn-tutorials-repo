import "./search.css";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { SearchBox } from "../../components/searchBox/SearchBox";
import { Tag } from "../../components/Tag";
import { MIN_LENGTH } from "./matcher";
import { useSearchOptions } from "./searchOptions";
import { NOTHING_PICKED, nothingPicked, queryChanged, SEARCH_INPUT_ID, searchClosed } from "./searchSlice";
import { usePageSearch } from "./usePageSearch";

/** The search above a lesson, which looks in the open page until "Elsewhere" takes it to the contents menu. */
export function PageSearch({ onElsewhere }: { onElsewhere: () => void }) {
    const dispatch = useAppDispatch();
    const query = useAppSelector((state) => state.search.query);
    const options = useSearchOptions("page");
    const elsewhere = useAppSelector((state) => state.search.elsewhere);
    const nothing = useAppSelector((state) => nothingPicked(state.search.options));
    const { active, count, index, walking, first, step, error } = usePageSearch();
    const away = { label: `Elsewhere${active ? ` (${elsewhere})` : ""}`, onClick: onElsewhere };

    function status(): string {
        if (error) {
            return error;
        }

        if (nothing) {
            return "";
        }

        if (!active) {
            return "";
        }

        return count ? `${index + 1} of ${count}` : "Not on this page.";
    }

    return (
        <Tag name="PageSearch">
            <div className="page-search">
                <SearchBox
                    title="Search this page"
                    label="Search this page"
                    inputId={SEARCH_INPUT_ID}
                    value={query}
                    minLength={MIN_LENGTH}
                    onChange={(value) => dispatch(queryChanged(value))}
                    onClose={() => dispatch(searchClosed())}
                    onStep={walking ? step : first}
                    status={status()}
                    warning={nothing ? NOTHING_PICKED : undefined}
                    actions={
                        walking && count
                            ? [
                                  // On the first match there is nothing before it, so the way out stands there.
                                  index === 0 ? away : { label: "‹ Previous", onClick: () => step(-1) },
                                  { label: "Next ›", onClick: () => step(1) },
                              ]
                            : [
                                  away,
                                  {
                                      label: `On this page${active ? ` (${count})` : ""}`,
                                      onClick: first,
                                      disabled: !count,
                                  },
                              ]
                    }
                    options={options}
                />
            </div>
        </Tag>
    );
}
