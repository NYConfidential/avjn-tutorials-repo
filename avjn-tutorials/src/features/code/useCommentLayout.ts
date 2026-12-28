import { useAppSelector } from "../../app/hooks";
import type { Arrange } from "./highlight";
import { type RefObject, useEffect, useLayoutEffect, useMemo, useState } from "react";

// Loaded apart from the first screen, which is at its size limit. Until then comments show as written.
let loaded: typeof import("./comments") | undefined;

/**
 * Lays out the "//" comments of a code box (comments.ts) for the width chosen in Options and the box's own size. It
 * measures again when the box changes size, when the code font or its size changes, and when a web font loads.
 */
export function useCommentLayout(box: RefObject<HTMLPreElement | null>, language: string, width: number): Arrange | undefined {
    const { code, app, codeLines, outputComments } = useAppSelector((state) => state.fontSettings.current);
    const [comments, setComments] = useState(loaded);
    const [size, setSize] = useState({ box: Infinity, wraps: false });

    useEffect(() => {
        void import("./comments").then((found) => {
            loaded = found;
            setComments(() => found);
        });
    }, []);

    useLayoutEffect(() => {
        const pre = box.current;
        const target = pre?.querySelector("code");
        if (!pre || !target || !comments) {
            return;
        }

        function measure() {
            const next = comments!.measureBox(pre!, target!);
            if (next) {
                setSize((old) => (old.box === next.box && old.wraps === next.wraps ? old : next));
            }
        }

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(pre);
        observer.observe(target);
        document.fonts.addEventListener("loadingdone", measure);
        return () => {
            observer.disconnect();
            document.fonts.removeEventListener("loadingdone", measure);
        };
    }, [box, comments, code, app, codeLines]);

    return useMemo(
        () => comments?.arrangeFor(language, { width, ...size, output: outputComments }),
        [comments, language, width, size, outputComments],
    );
}
