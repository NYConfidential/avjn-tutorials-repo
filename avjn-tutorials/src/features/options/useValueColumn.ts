import { useEffect } from "react";

/** The sliders whose values stand in one column: those in the same unit, and apart from them the Density slider. */
const columnOf = (value: HTMLElement) =>
    `${value.textContent?.replace(/[\d.\s]/g, "")} ${value.closest(".density-settings") !== null}`;

/**
 * Makes each slider's value column (--value in options.css) only as wide as the longest value in its unit, so that no
 * room is wasted beside "5px" because another slider says "100%".
 */
export function useValueColumn(body: Element | null | undefined) {
    useEffect(() => {
        if (!(body instanceof HTMLElement)) {
            return;
        }

        function fit(box: HTMLElement) {
            const values = [...box.querySelectorAll<HTMLElement>(".size-control output")];
            const widest = new Map<string, number>();

            for (const value of values) {
                value.style.width = "max-content";
                // A whole pixel more than rounding down could leave short. A hidden tab's values have no width.
                const width = value.offsetWidth && value.offsetWidth + 1;
                value.style.width = "";
                widest.set(columnOf(value), Math.max(width, widest.get(columnOf(value)) ?? 0));
            }

            for (const value of values) {
                const width = widest.get(columnOf(value));

                if (width) {
                    value.parentElement!.style.setProperty("--value", `${width}px`);
                } else {
                    value.parentElement!.style.removeProperty("--value");
                }
            }
        }

        const refit = () => fit(body);
        // New sliders, another value, another tab, and a change of the text's size.
        const changes = new MutationObserver(refit);
        changes.observe(body, { subtree: true, childList: true, characterData: true, attributeFilter: ["hidden"] });
        const sizes = new ResizeObserver(refit);
        sizes.observe(body);
        document.fonts?.addEventListener("loadingdone", refit);
        refit();

        return () => {
            changes.disconnect();
            sizes.disconnect();
            document.fonts?.removeEventListener("loadingdone", refit);
        };
    }, [body]);
}
