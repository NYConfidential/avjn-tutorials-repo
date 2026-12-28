import { SEARCH_STEP } from "../../app/screen";
import { showMatch } from "./showMatch";

/** The name of the highlight left on the match, styled as the current one. */
const KEPT = "page-current";

/** How long the screen has to hold its size before the page moves: a phone's keyboard takes a moment to leave. */
const SETTLED_MS = 400;

let release = () => {};

/**
 * After the page search closes: keeps the match it had reached highlighted, and brings it up under the pinned headings
 * once the search box and the keyboard are gone. The next tap in the lesson ends the highlight.
 */
export function keepFound(range: Range) {
    release();

    const main = document.querySelector(".app-main");
    let timer = 0;

    const move = () => {
        window.removeEventListener("resize", wait);

        if (range.startContainer.isConnected) {
            window.dispatchEvent(new Event(SEARCH_STEP));
            showMatch(range);
            main?.addEventListener("click", release);
        }
    };

    function wait() {
        window.clearTimeout(timer);
        timer = window.setTimeout(move, SETTLED_MS);
    }

    if (CSS.highlights) {
        CSS.highlights.set(KEPT, new Highlight(range));
    }

    window.addEventListener("resize", wait);
    wait();

    release = () => {
        release = () => {};
        window.clearTimeout(timer);
        window.removeEventListener("resize", wait);
        main?.removeEventListener("click", release);
        CSS.highlights?.delete(KEPT);
    };
}

/** Ends what a closed search left, as another one opens. */
export function releaseFound() {
    release();
}
