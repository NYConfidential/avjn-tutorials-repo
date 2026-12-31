import type { DiagramVisual } from "./visualModel";
import { VisualScroll } from "./VisualScroll";
import { useEffect, useId, useState, useSyncExternalStore } from "react";

async function loadMermaid() {
    const { default: mermaid } = await import("@mermaid-js/mermaid-base");
    await mermaid.registerPlugins([
        { id: "flowchart", loader: () => import("@mermaid-js/diagram-flowchart") },
        { id: "sequence", loader: () => import("@mermaid-js/diagram-sequence") },
        { id: "state", loader: () => import("@mermaid-js/diagram-state") },
        { id: "class", loader: () => import("@mermaid-js/diagram-class") },
        { id: "architecture", loader: () => import("@mermaid-js/diagram-architecture") },
    ]);
    return mermaid;
}

let loading: ReturnType<typeof loadMermaid> | undefined;

function theme() {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "neutral";
}

function watchTheme(update: () => void) {
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
}

export function TutorialDiagram({ visual }: { visual: DiagramVisual }) {
    const id = useId();
    const currentTheme = useSyncExternalStore(watchTheme, theme);
    const key = currentTheme + visual.definition;
    const [result, setResult] = useState<{ key: string; url: string | null; width?: number }>();
    const [failedUrl, setFailedUrl] = useState("");
    const { definition } = visual;

    useEffect(() => {
        let active = true;
        let objectUrl: string | undefined;

        (loading ??= loadMermaid())
            .then((mermaid) =>
                mermaid.render("tutorial-diagram-" + id.replaceAll(/[^a-zA-Z0-9_-]/g, ""), definition, {
                    config: {
                        securityLevel: "stricter",
                        imageLabels: false,
                        startOnLoad: false,
                        suppressErrorRendering: true,
                        theme: currentTheme,
                        maxTextSize: 16000,
                        maxEdges: 160,
                    },
                }),
            )
            .then(({ svg }) => {
                if (!active) return;

                // Display only as an image. Do not mount generated markup or invoke Mermaid's interaction callbacks.
                objectUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
                // SVG images without explicit dimensions otherwise default to the browser's image sizing.
                const root = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;

                const width = Number(
                    root
                        .getAttribute("viewBox")
                        ?.trim()
                        .split(/[\s,]+/)[2],
                );

                setResult({ key, url: objectUrl, width: Number.isFinite(width) && width > 0 ? Math.ceil(width) : undefined });
            })
            .catch(() => {
                if (active) setResult({ key, url: null });
            });

        return () => {
            active = false;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [definition, currentTheme, id, key]);

    if (result?.key !== key)
        return (
            <p className="tutorial-visual-message" role="status">
                Rendering diagram…
            </p>
        );

    return result.url && failedUrl !== result.url ? (
        <VisualScroll label={visual.title ?? "Diagram"}>
            <img
                className="tutorial-visual-image tutorial-diagram-image"
                src={result.url}
                style={{ inlineSize: result.width }}
                alt={visual.description}
                onError={() => setFailedUrl(result.url ?? "")}
            />
        </VisualScroll>
    ) : (
        <p className="tutorial-visual-message">Diagram unavailable. {visual.description}</p>
    );
}
