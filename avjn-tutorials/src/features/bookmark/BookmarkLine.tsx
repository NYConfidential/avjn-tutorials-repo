import { Tag } from "../../components/Tag";
import { useModuleNumbers } from "../outline/useModuleNumbers";
import { useBookmark } from "./bookmark";
import { bookmarkPath } from "./bookmarkPath";
import { useOpenBookmark } from "./useOpenBookmark";

/** Where the bookmark is, under the header's buttons. Nothing shows without one. */
export function BookmarkLine() {
    const bookmark = useBookmark();
    const displayId = useModuleNumbers();
    const openBookmark = useOpenBookmark();

    return bookmark ? (
        <Tag name="BookmarkLine">
            <p className="bookmark-line">
                <button type="button" className="bookmark-link" onClick={() => openBookmark(bookmark)}>
                    Bookmark: {bookmarkPath(displayId(bookmark))}
                </button>
            </p>
        </Tag>
    ) : null;
}
