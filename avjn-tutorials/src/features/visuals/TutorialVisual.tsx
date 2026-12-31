import "./visuals.css";
import { TutorialChart } from "./TutorialChart";
import { TutorialDiagram } from "./TutorialDiagram";
import { TutorialImage } from "./TutorialImage";
import { TutorialTable } from "./TutorialTable";
import { isTutorialVisual } from "./visualModel";

export function TutorialVisual({ visual }: { visual: unknown }) {
    if (!isTutorialVisual(visual)) return <p className="tutorial-visual-message">Visual unavailable.</p>;

    return (
        <figure className="tutorial-visual" data-visual-type={visual.type}>
            {(visual.title || visual.caption) && (
                <figcaption>
                    {visual.title && <strong>{visual.title}</strong>}
                    {visual.caption && <span>{visual.caption}</span>}
                </figcaption>
            )}
            {visual.type === "image" && <TutorialImage visual={visual} />}
            {visual.type === "diagram" && <TutorialDiagram visual={visual} />}
            {visual.type === "chart" && <TutorialChart visual={visual} />}
            {visual.type === "table" && (
                <>
                    <p className="tutorial-table-description">{visual.description}</p>
                    <TutorialTable label={visual.title ?? visual.description} columns={visual.columns} rows={visual.rows} />
                </>
            )}
        </figure>
    );
}
