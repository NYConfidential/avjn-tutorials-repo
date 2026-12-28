import { useLayoutEffect } from "react";

/**
 * While the page is searched, the bottom of the pinned search box counts as the top of the page: headers pin below it
 * and jumps stop below it (--search-top, in search.css and the lesson's styles). Closing the box gives the real top
 * back.
 */
export function usePinnedBelow() {
    useLayoutEffect(() => {
        const box = document.querySelector<HTMLElement>(".page-search .searchbox-top");
        const main = box?.closest<HTMLElement>(".app-main");

        if (!box || !main) {
            return;
        }

        const measure = () => main.style.setProperty("--search-top", `${box.offsetHeight}px`);

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(box);

        return () => {
            observer.disconnect();
            main.style.removeProperty("--search-top");
        };
    }, []);
}
