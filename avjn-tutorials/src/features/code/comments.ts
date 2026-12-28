/**
 * How "//" comments are laid out in a code box. The content holds them as written; only the display changes, so copying
 * from a box still gets each comment whole.
 *
 * A comment that fits "Format code for" stays a "//" line above its code. A longer one becomes a block with "/*" and
 * the closing marker on lines of their own, which a tap on its first line folds. An output comment goes under the line that
 * prints (Options > Code > Output comments) and, when it is too long, continues on more "//" lines. Every comment
 * starts at its code's indent.
 */

import { isStacked } from "../../app/screen";
import { uiZoom } from "../../app/uiZoom";
import type { CodeComments } from "../settings/fontSettingsSlice";
import { type Arrange, type CodeItem, stripTags } from "./highlight";

/** The languages whose comments are "//", by the content's names. The empty name is C#. */
export const SLASH_LANGUAGES: readonly string[] = ["", "csharp", "typescript", "ts", "tsx", "js", "jsx", "javascript"];

export interface CommentLayout {
    /** The width chosen in Options > Code, in characters. */
    width: number;
    /** The characters that fit across the box; Infinity until it is measured. */
    box: number;
    /** Whether the box wraps long lines, rather than scrolling sideways. */
    wraps: boolean;
    /** Where output comments go. */
    output: CodeComments;
    /** Whether the screen shows wide indents at half their size (App.css). */
    halved: boolean;
}

/** The layout for this language and box; code whose comments aren't "//" keeps its lines. */
export function arrangeFor(language: string, layout: Omit<CommentLayout, "halved">): Arrange {
    return (lines, wide) =>
        SLASH_LANGUAGES.includes(language) ? layoutComments(lines, { ...layout, halved: isStacked() }, wide) : null;
}

/** The characters that fit across a code box, and whether it wraps; nothing for a box that isn't showing. */
export function measureBox(pre: HTMLElement, code: HTMLElement) {
    const probe = document.createElement("span");
    probe.textContent = "0".repeat(100);
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    probe.style.whiteSpace = "pre";
    code.appendChild(probe);
    const charWidth = probe.getBoundingClientRect().width / 100 / uiZoom();
    probe.remove();
    if (!charWidth || !pre.clientWidth) {
        return null;
    }
    const style = getComputedStyle(pre);
    const codeStyle = getComputedStyle(code);

    // The code keeps a little room on its right for the width line.
    const inner =
        pre.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - parseFloat(codeStyle.paddingRight);

    return { box: Math.floor(inner / charWidth + 0.01), wraps: codeStyle.whiteSpace === "pre-wrap" };
}

const OPEN = '<span class="hljs-comment">//';

/** Splits the highlighted lines into code and comments, laid out for this box. */
export function layoutComments(lines: string[], layout: CommentLayout, wide: boolean): CodeItem[] {
    const limit = layout.wraps ? Math.min(layout.width, layout.box) : layout.width;
    const items: CodeItem[] = [];
    let run: { indent: string; texts: string[]; html: string[] } | null = null;

    const shown = (indent: string) => (wide && layout.halved ? Math.floor(indent.length / 2) : indent.length);

    /** The text as "//" lines that each fit the box. */
    const slashLines = (indent: string, text: string) => {
        for (const piece of wrapWords(text, limit - shown(indent) - 3)) {
            items.push({ html: `${indent}<span class="hljs-comment">//${piece && ` ${escape(piece)}`}</span>`, comment: true });
        }
    };

    function flush() {
        if (!run) {
            return;
        }
        const { indent, texts } = run;
        const paragraphs = joinSentences(texts);
        const long = paragraphs.length > 1 || indent.length + 3 + paragraphs[0].length > layout.width;

        if (!long) {
            slashLines(indent, paragraphs[0]);
        } else if (paragraphs.some((text) => text.includes("*/"))) {
            paragraphs.forEach((text) => slashLines(indent, text));
        } else {
            items.push({ indent, lines: paragraphs.map(escape) });
        }
        run = null;
    }

    for (const line of lines) {
        const start = line.indexOf(OPEN);
        const own = start >= 0 && line.slice(0, start).trim() === "" && endsWithComment(line.slice(start));
        const rest = own ? unescape(stripTags(line.slice(start))).slice(2) : "";

        if (own && !rest.startsWith("/")) {
            const indent = line.slice(0, start);
            const text = rest.replace(/^ /, "").trimEnd();

            // What a line prints is never folded away, nor joined to the comment around it.
            if (/^(Output\b|\.\.\.)/i.test(text)) {
                flush();
                slashLines(indent, text);
                continue;
            }
            if (run && run.indent !== indent) {
                flush();
            }
            run ??= { indent, texts: [], html: [] };
            run.texts.push(text);
            continue;
        }
        flush();
        moveEndComment(line);
    }
    flush();
    return items;

    /** Puts a comment that ends a line of code under it, when the setting asks for that. */
    function moveEndComment(line: string) {
        const start = line.lastIndexOf(OPEN);
        const before = line.slice(0, Math.max(start, 0));
        const code = before.trimEnd();

        if (start < 0 || layout.output === "beside" || !endsWithComment(line.slice(start)) || !stripTags(code)) {
            items.push({ html: line, comment: false });
            return;
        }

        const plain = unescape(stripTags(line));
        const indent = /^[ \t]*/.exec(plain)![0];

        if (layout.output === "fit" && plain.length - indent.length + shown(indent) <= Math.min(layout.width, layout.box)) {
            items.push({ html: line, comment: false });
            return;
        }

        // Tags that close after the comment belong to the code: they were opened before it.
        const comment = line.slice(start);
        const closers = /(?:<\/span>)*$/.exec(comment)![0].slice("</span>".length);
        items.push({ html: code + closers, comment: false });
        slashLines(indent, unescape(stripTags(comment)).slice(2).trim());
    }
}

/** A line at least this long was broken for want of room, so the next may run on from it. */
const FULL_LINE = 60;

/**
 * Joins the lines of a comment that run on into one another: a long line that doesn't end a sentence or a statement,
 * and the line after it. A short line, an indented one, a list item and commented-out code keep their own line.
 */
export function joinSentences(texts: string[]): string[] {
    const result: string[] = [];
    let previous = "";
    for (const text of texts) {
        const runsOn =
            previous.length >= FULL_LINE && text && !/[.!?:;{}]$|\/\//.test(previous) && !/^(\s|[-*•>]\s|\d+[.)]\s)/.test(text);

        if (runsOn) {
            result[result.length - 1] += ` ${text}`;
        } else {
            result.push(text);
        }
        previous = text;
    }
    return result;
}

/** The text in lines of at most this many characters, broken between words; a longer word has a line to itself. */
export function wrapWords(text: string, width: number): string[] {
    const room = Math.max(width, 12);
    if (text.length <= room) {
        return [text];
    }
    const indent = /^\s*/.exec(text)![0];
    const lines: string[] = [];
    let line = "";
    for (const word of text.trim().split(/\s+/)) {
        if (line && indent.length + line.length + 1 + word.length > room) {
            lines.push(indent + line);
            line = word;
        } else {
            line = line ? `${line} ${word}` : word;
        }
    }
    lines.push(indent + line);
    return lines;
}

/** Whether the text, which starts with the comment's span, is that span alone, closed, and then only closing tags. */
function endsWithComment(rest: string): boolean {
    let depth = 0;
    let i = 0;
    for (const match of rest.matchAll(/<span\b[^>]*>|<\/span>/g)) {
        depth += match[0] === "</span>" ? -1 : 1;
        i = match.index + match[0].length;
        if (depth === 0) {
            break;
        }
    }
    return depth === 0 && /^(<\/span>)*$/.test(rest.slice(i));
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#x27;": "'" };

function unescape(html: string): string {
    return html.replace(/&(amp|lt|gt|quot|#x27);/g, (entity) => ENTITIES[entity]);
}

function escape(text: string): string {
    return text.replace(/[&<>"']/g, (char) => Object.keys(ENTITIES).find((key) => ENTITIES[key] === char)!);
}
