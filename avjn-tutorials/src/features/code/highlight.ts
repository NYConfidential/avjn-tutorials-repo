import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import csharp from "highlight.js/lib/languages/csharp";
import css from "highlight.js/lib/languages/css";
import json from "highlight.js/lib/languages/json";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";

hljs.registerLanguage("csharp", csharp);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("json", json);
hljs.registerLanguage("css", css);
// TypeScript's grammar also reads JSX and plain JavaScript, so it serves every script language here.
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("yaml", yaml);

/** Content language names that map to another registered grammar. */
const ALIASES: Record<string, string> = {
    shell: "bash",
    ts: "typescript",
    tsx: "typescript",
    js: "typescript",
    jsx: "typescript",
    html: "xml",
};

/** One line of highlighted code, or a long comment with its text lines. */
export type CodeItem = { html: string; comment: boolean } | { indent: string; lines: string[] };

/** Lays out the lines' comments; null leaves a language's lines as they are. */
export type Arrange = (lines: string[], wide: boolean) => CodeItem[] | null;

/**
 * Returns the code as highlighted HTML, or null when the language has no grammar (the caller then shows plain text).
 * highlight.js escapes the code itself, so the result is safe to insert as HTML.
 * "//" comments are laid out by `arrange` (comments.ts), where given.
 */
export function highlightCode(code: string, language: string, arrange?: Arrange): string | null {
    const name = ALIASES[language] ?? language;
    if (!hljs.getLanguage(name)) {
        return null;
    }
    const lines = splitLines(hljs.highlight(code, { language: name, ignoreIllegals: true }).value);
    const wide = indentsWide(code);

    const items =
        arrange?.(lines, wide) ??
        lines.map((html) => ({ html, comment: /^ *<span class="hljs-comment">[^<]*<\/span>$/.test(html) }));

    return items
        .map((item, i) => {
            const last = i === items.length - 1;
            return "lines" in item ? block(item, wide) : codeLine(item.html, !last, wide, item.comment);
        })
        .join("");
}

/** A long comment: its first line is a button that folds the rest, which stays in the page so a copy has it. */
function block({ indent, lines }: { indent: string; lines: string[] }, wide: boolean): string {
    const line = (text: string) => codeLine(`${indent}<span class="hljs-comment">${text}</span>`, false, wide, true);

    return (
        `<span class="code-note"><button type="button" class="note-fold" aria-expanded="true">${line("/*")}</button>` +
        `<span class="note-body">${lines.map(line).join("")}${line("*/")}</span></span>`
    );
}

/**
 * Whether the code indents by four characters or more, as C# does, so that a narrow screen can show its indents at half
 * the size. Code with a line indented by two keeps its indents. The " *" lines of a block comment don't count.
 */
export function indentsWide(code: string): boolean {
    return !code.split("\n").some((line) => /^ {1,3}(?![\s*])/.test(line));
}

/**
 * Splits highlighted HTML into its lines, each with whole tags: a span that runs over a line break, as a block comment
 * or a verbatim string does, is closed at the end of the line and opened again on the next one.
 */
export function splitLines(html: string): string[] {
    const open: string[] = [];
    return html.split("\n").map((line) => {
        const start = open.join("");
        for (const match of line.matchAll(/<span\b[^>]*>|<\/span>/g)) {
            if (match[0] === "</span>") {
                open.pop();
            } else {
                open.push(match[0]);
            }
        }
        return start + line + "</span>".repeat(open.length);
    });
}

/**
 * One line of code in a .code-line span that carries its indent, in characters, so that App.css can start each piece
 * of a wrapped line a little to the right of the line's own indent. A <wbr> after each ".", "(", "," and a generic
 * type's "<" lets a long line wrap there, between names, rather than in the middle of one; it adds nothing to the text that is copied. The
 * line break is in a .code-eol span, which App.css hides where each line is a block of its own, except on a blank line,
 * so a copy has the code's blank lines and no others.
 *
 * A line can also wrap after the "=" before a value and before a closing tag. Where the code indents wide, the line is
 * marked .wide and its indent sits in a .code-indent span, which App.css narrows on a narrow screen; the spaces stay in
 * the text, so a copy keeps them.
 */
function codeLine(html: string, lineBreak: boolean, wide: boolean, comment: boolean): string {
    const indent = /^ */.exec(stripTags(html))![0].length;

    // The text of a string is the program's own, so it gets no extra break points; a {…} inside an interpolated one does.
    const spans: string[] = [];

    const breakable = html.replace(/(<[^>]*>)|([^<]+)/g, (_, tag: string | undefined, text: string | undefined) => {
        if (tag?.startsWith("</")) {
            spans.pop();
        } else if (tag) {
            spans.push(/hljs-(string|tag|subst)/.exec(tag)?.[1] ?? "");
        }

        if (tag) {
            return tag;
        }
        if (spans.at(-1) === "string") {
            return text!;
        }

        const wrapped = text!.replace(/([.(,]|=(?=\{))(?=[^\s\d.(),;])/g, "$1<wbr>");
        // Between a generic type and its arguments, as in ISpanParsable<BigInteger>, but not inside a markup tag.
        return spans.includes("tag") ? wrapped : wrapped.replace(/(?<=\w|^)&lt;(?=\w|$)/g, "&lt;<wbr>");
    });

    const wrappable = breakable
        .replace(/=(?=<span class="hljs-string">)/g, "=<wbr>")
        // Not at the start of a line, where there is nothing to wrap away from.
        .replace(/(?<=[^\s>]|<\/span>)(?=<span class="hljs-tag">&lt;\/)/g, "<wbr>");

    const indented =
        wide && indent > 0 ? wrappable.replace(/^((?:<[^>]*>)*)( +)/, '$1<span class="code-indent">$2</span>') : wrappable;

    const blank = stripTags(html).trim() === "" ? " blank" : "";

    return `<span class="code-line${blank}${wide ? " wide" : ""}${comment ? " code-comment" : ""}" style="--indent: ${indent}">${indented}${lineBreak ? '<span class="code-eol">\n</span>' : ""}</span>`;
}

export function stripTags(html: string): string {
    return html.replace(/<[^>]*>/g, "");
}
