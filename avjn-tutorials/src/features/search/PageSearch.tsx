import "./search.css";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { SearchBox } from "../../components/searchBox/SearchBox";
import { Tag } from "../../components/Tag";
import { MIN_LENGTH } from "./matcher";
import { useSearchOptions } from "./searchOptions";
import { queryChanged, SEARCH_INPUT_ID, searchClosed } from "./searchSlice";
import { usePageSearch } from "./usePageSearch";

/** The search above a lesson, which looks in the open page until "Search everything" widens it. */
export function PageSearch({ onEverything }: { onEverything: () => void }) {
    const dispatch = useAppDispatch();
    const query = useAppSelector((state) => state.search.query);
    const options = useSearchOptions("page");
    const { active, count, index, step, error } = usePageSearch();

    function status(): string {
        if (error) {
            return error;
        }

        if (!active) {
            return `Type ${MIN_LENGTH} or more characters.`;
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
                    onChange={(value) => dispatch(queryChanged(value))}
                    onClose={() => dispatch(searchClosed())}
                    onStep={step}
                    canStep={count > 0}
                    status={status()}
                    action={
                        <Tag name="EverythingButton">
                            <button type="button" className="searchbox-action" onClick={onEverything}>
                                Search everything
                            </button>
                        </Tag>
                    }
                    options={options}
                />
            </div>
        </Tag>
    );
}
