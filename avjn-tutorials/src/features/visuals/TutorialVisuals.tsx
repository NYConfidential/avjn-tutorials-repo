import type { Visual } from "./visualModel";
import { lazy, Suspense } from "react";

const VisualView = lazy(() => import("./TutorialVisual").then((module) => ({ default: module.TutorialVisual })));

export function TutorialVisuals({ visuals }: { visuals?: Visual[] }) {
    if (visuals === undefined) return null;
    if (!Array.isArray(visuals)) return <p className="muted">Visuals unavailable.</p>;
    if (!visuals.length) return null;

    return (
        <Suspense
            fallback={
                <p className="muted" role="status">
                    Loading visuals…
                </p>
            }
        >
            {visuals.map((visual, index) => (
                <VisualView key={index} visual={visual} />
            ))}
        </Suspense>
    );
}
