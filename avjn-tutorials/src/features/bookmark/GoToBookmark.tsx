import "./bookmark.css";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Tag } from "../../components/Tag";
import { fetchModuleContent } from "../content/lessonsSlice";
import { menuRevealRequested } from "../curriculum/curriculumSlice";
import { searchClosed } from "../search/searchSlice";
import { useBookmark } from "./bookmark";

/** Under the menu's top Expand all and Collapse all: unfolds the menu to the bookmarked row, in the middle of the screen. */
export default function GoToBookmark() {
    const dispatch = useAppDispatch();
    const bookmark = useBookmark();
    const module = useAppSelector(({ curriculum }) => curriculum.data?.modules.find((m) => m.id === bookmark?.split(".")[0]));

    if (!bookmark || !module) {
        return null;
    }

    async function show() {
        // A section's rows are there only once its module's content is.
        await dispatch(fetchModuleContent(module!));
        dispatch(searchClosed());
        dispatch(menuRevealRequested(bookmark!));

        // After the menu has opened the path and done its own scrolling.
        requestAnimationFrame(() =>
            requestAnimationFrame(() =>
                document.querySelector(`.app-sidebar [data-id="${bookmark}"] > .tree-row`)?.scrollIntoView({ block: "center" }),
            ),
        );
    }

    return (
        <Tag name="GoToBookmark">
            <>
                {/* The blue border on the bookmarked row. A rule of its own, so the rows need not know of bookmarks. */}
                <style>{`.curriculum-tree [data-id="${CSS.escape(bookmark)}"] > .tree-row { box-shadow: inset 0 0 0 2px light-dark(#2563eb, #60a5fa); }`}</style>
                <button type="button" className="tree-action go-to-bookmark" onClick={show}>
                    Go to Bookmark
                </button>
            </>
        </Tag>
    );
}
