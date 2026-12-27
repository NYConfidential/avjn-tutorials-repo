import type { Matcher } from "./matcher";

/** A phrase may run across these pieces, but not from one block of the page into the next. */
const BLOCKS = "p, li, pre, h1, h2, h3, h4, h5, h6, td, th, figcaption, button, summary, div, section, article, header";

/** Where the matcher finds something in the text shown under an element, in reading order. */
export function findInPage(root: Element, matcher: Matcher): Range[] {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const found: Range[] = [];
    let block: Element | null = null;
    let nodes: Text[] = [];

    function search() {
        const text = nodes.map((node) => node.data).join("");
        let spans = matcher.ranges(text);

        for (let i = 0, passed = 0; i < nodes.length && spans.length; i++) {
            const end = passed + nodes[i].length;

            // Each match that starts in this node, however many nodes it runs through.
            while (spans.length && spans[0][0] < end) {
                const [from, to] = spans[0];
                const range = document.createRange();
                range.setStart(nodes[i], from - passed);
                let last = i;
                let before = passed;

                while (before + nodes[last].length < to) {
                    before += nodes[last++].length;
                }

                range.setEnd(nodes[last], to - before);
                found.push(range);
                spans = spans.slice(1);
            }

            passed = end;
        }

        nodes = [];
    }

    for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
        const parent = node.parentElement;

        // Closed boxes, and the search card itself, aren't part of the page.
        if (!parent || parent.closest(".page-search") || parent.checkVisibility?.() === false) {
            continue;
        }

        const own = parent.closest(BLOCKS);

        if (own !== block) {
            search();
            block = own;
        }

        nodes.push(node);
    }

    search();
    return found;
}
