/** Where a type definition declares a member, and how a link to the member shows it. */

const HIGHLIGHT = "member-target";

function escape(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * The start and end, in the code, of the first signature that declares this member; null if none does. Members are
 * the least indented lines of a definition, so a parameter or a base type of the same name is not taken for one.
 */
export function findMember(code: string, name: string): { start: number; end: number } | null {
    const body = code.indexOf("{");

    const pattern = new RegExp(
        `^([ \\t]+)(?![ \\t]|//|:)(?:[^\\n]*?(?<![\\w.$]))?${escape(name)}(?=\\??[<(:;]| \\{| =|,|$)`,
        "gm",
    );

    let best: RegExpExecArray | null = null;

    for (const match of code.matchAll(pattern)) {
        if (match.index > body && (!best || match[1].length < best[1].length)) {
            best = match;
        }
    }

    if (!best) {
        return null;
    }

    const start = best.index + best[1].length;
    // A signature ends at the first line closed by ";" or a property's braces, or before the blank line after it.
    // An enum's value, one line with no brackets, ends at its comma.
    const value = /^[^\n([{;]*,[ \t]*$/m.exec(code.slice(start).split("\n", 1)[0]);
    const rest = value ?? /(?:;|\{[^{}\n]*\})[ \t]*(?:\/\/[^\n]*)?$|(?=\n\n)/m.exec(code.slice(start));
    return { start, end: rest ? start + rest.index + rest[0].length : code.length };
}

/** A range over these characters of an element's text. */
function rangeOf(element: Element, start: number, end: number): Range {
    const range = document.createRange();
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let passed = 0;

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const length = node.textContent?.length ?? 0;

        if (passed <= start && start < passed + length) {
            range.setStart(node, start - passed);
        }

        if (end <= passed + length) {
            range.setEnd(node, end - passed);
            break;
        }

        passed += length;
    }

    return range;
}

/** The highlight stays until the reader goes back, follows another link or leaves the page. */
export function clearMember() {
    CSS.highlights?.delete(HIGHLIGHT);
}

/** Highlights a member's line, once its code is on the page. The page stays where it is, at the top of the type. */
export function highlightMember(target: Element, name: string, tries = 30) {
    const code = target.querySelector("pre.code-island code");
    const found = code && findMember(code.textContent ?? "", name);

    if (!found) {
        if (tries > 0) {
            window.requestAnimationFrame(() => highlightMember(target, name, tries - 1));
        }

        return;
    }

    clearMember();

    // A browser without custom highlights shows the type without the mark.
    if (CSS.highlights) {
        CSS.highlights.set(HIGHLIGHT, new Highlight(rangeOf(code, found.start, found.end)));
    }
}
