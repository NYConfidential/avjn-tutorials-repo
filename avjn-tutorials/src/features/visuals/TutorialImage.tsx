import { contentUrl } from "../../app/content";
import type { ImageVisual } from "./visualModel";
import { VisualScroll } from "./VisualScroll";
import { useState } from "react";

export function TutorialImage({ visual }: { visual: ImageVisual }) {
    const source = contentUrl(visual.src);
    const [failedSource, setFailedSource] = useState("");

    if (failedSource === source) {
        return <p className="tutorial-visual-message">Image unavailable. {visual.alt}</p>;
    }

    const illustration = visual.src.toLowerCase().endsWith(".svg");

    const image = (
        <img
            className={illustration ? "tutorial-visual-image tutorial-svg-illustration" : "tutorial-visual-image"}
            src={source}
            alt={visual.alt}
            loading="lazy"
            decoding="async"
            onError={() => setFailedSource(source)}
        />
    );

    return illustration ? <VisualScroll label={visual.title ?? "Illustration"}>{image}</VisualScroll> : image;
}
