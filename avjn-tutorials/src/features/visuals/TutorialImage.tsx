import { contentUrl } from "../../app/content";
import type { ImageVisual } from "./visualModel";
import { useState } from "react";

export function TutorialImage({ visual }: { visual: ImageVisual }) {
    const source = contentUrl(visual.src);
    const [failedSource, setFailedSource] = useState("");

    if (failedSource === source) {
        return <p className="tutorial-visual-message">Image unavailable. {visual.alt}</p>;
    }

    return (
        <img
            className="tutorial-visual-image"
            src={source}
            alt={visual.alt}
            loading="lazy"
            decoding="async"
            onError={() => setFailedSource(source)}
        />
    );
}
