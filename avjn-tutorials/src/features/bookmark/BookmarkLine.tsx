import { Tag } from "../../components/Tag";
import { useBookmark } from "./bookmark";
import { bookmarkPath } from "./bookmarkPath";

/** Where the bookmark is, under the header's buttons. Nothing shows without one. */
export function BookmarkLine() {
    const bookmark = useBookmark();

    return bookmark ? (
        <Tag name="BookmarkLine">
            <p className="bookmark-line">Last bookmark: {bookmarkPath(bookmark)}</p>
        </Tag>
    ) : null;
}
