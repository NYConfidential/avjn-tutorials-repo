import { ErrorBoundary } from "../../components/ErrorBoundary";
import { Tag } from "../../components/Tag";
import { lazy, Suspense } from "react";

const GoToBookmark = lazy(() => import("../bookmark/GoToBookmark"));

interface Props {
    place: "top" | "bottom";
    onSetAll: (open: boolean, button: HTMLElement) => void;
}

/** Expand all and Collapse all, above and below the tree. */
export function BulkActions({ place, onSetAll }: Props) {
    return (
        <Tag name="BulkActions">
            <div className={`tree-actions tree-actions-${place}`} role="group" aria-label="Expand or collapse the contents">
                <Tag name="ExpandAllButton">
                    <button type="button" className="tree-action" onClick={(e) => onSetAll(true, e.currentTarget)}>
                        <span className="tree-action-icon expand" aria-hidden="true" />
                        Expand all
                    </button>
                </Tag>
                <Tag name="CollapseAllButton">
                    <button type="button" className="tree-action" onClick={(e) => onSetAll(false, e.currentTarget)}>
                        <span className="tree-action-icon collapse" aria-hidden="true" />
                        Collapse all
                    </button>
                </Tag>
                {place === "top" && (
                    <ErrorBoundary>
                        <Suspense>
                            <GoToBookmark />
                        </Suspense>
                    </ErrorBoundary>
                )}
            </div>
        </Tag>
    );
}
