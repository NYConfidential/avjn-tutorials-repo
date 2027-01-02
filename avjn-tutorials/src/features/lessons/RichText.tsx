/**
 * Lesson prose uses a tiny markup: blank lines separate blocks, lines starting with "- " make a bulleted list,
 * lines starting with "1. " a numbered one, **text** is bold, and single backticks mark inline code.
 */

import { breakable } from "../../components/breakable";
import { toBlocks } from "../content/richTextBlocks";
import { Fragment, type ReactNode } from "react";

/** Renders one run of prose, bold or not, out of its paragraph or list item. */
type Run = (text: string, bold: boolean, block: string) => ReactNode;

const INLINE_TOKEN = /(\*\*.+?\*\*|(?<!`)`[^`\n]+`(?!`))/;
const INLINE_CODE = /(?<!`)`([^`\n]+)`(?!`)/;

function inline(text: string, run: Run) {
    return text.split(INLINE_TOKEN).map((part, i) => {
        if (i % 2 === 0) {
            return <span key={i}>{run(part, false, text)}</span>;
        }
        if (part.startsWith("`")) {
            return <code key={i}>{breakable(part.slice(1, -1))}</code>;
        }
        const bold = part.slice(2, -2).split(INLINE_CODE);
        return (
            <strong key={i}>
                {bold.map((piece, j) =>
                    j % 2 === 0 ? <Fragment key={j}>{run(piece, true, text)}</Fragment> : <code key={j}>{breakable(piece)}</code>,
                )}
            </strong>
        );
    });
}

/**
 * A plain function, not a component: it calls run for every piece of text in reading order while the caller renders,
 * so the caller can tell a first mention from a later one.
 */
export function richText(text: string, run: Run): ReactNode {
    return toBlocks(text).map(({ kind: Tag, lines }, i) =>
        Tag === "p" ? (
            <p key={i}>{inline(lines.join("\n"), run)}</p>
        ) : (
            <Tag key={i}>
                {lines.map((line, j) => (
                    <li key={j}>{inline(line, run)}</li>
                ))}
            </Tag>
        ),
    );
}
