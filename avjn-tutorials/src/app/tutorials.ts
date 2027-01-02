import list from "./tutorials.json";

/**
 * The tutorials the app holds, in the order the front page lists them. To add one, add an entry to tutorials.json and
 * its content under public/content/<id>/.
 *
 * Each tutorial has its own address ("?tutorial=claude#/2.1") and going to another one loads the page afresh, so
 * nothing in the app has to tell two tutorials' module 2 apart.
 */
export interface Tutorial {
    /** Permanent: it is in the tutorial's links, its content folder's name and its saved progress. */
    id: string;
    title: string;
    description: string;
    /** The language of code that names none, such as a quiz question's. */
    codeLanguage: string;
    /** Each topic has its own quiz and interview questions, in place of the module's Quizzes and Interview pages. */
    topicPractice?: boolean;
    /** Published as JSON without a corresponding database tutorial. */
    staticOnly?: boolean;
    /** Show numbered jumps from the lesson text to code examples in place of subsection skip buttons. */
    exampleJumps?: boolean;
    /** Wording for the "Discuss with Claude" prompts. */
    prompts: {
        /** Who the reader is and what they are studying. */
        audience: string;
        /** What the tutorial teaches, as in "the C# and .NET concept it tests". */
        subject: string;
        /** The versions or products in use, as in "the alternatives in C# 14 and .NET 10". */
        stack: string;
        /** What to weigh in a trade-off, as in "the alternatives, their performance and failure modes". */
        costs: string;
    };
}

export const TUTORIALS: Tutorial[] = list;

const PARAM = "tutorial";

/** The address of a tutorial's start, or of the front page. */
export function tutorialUrl(id: string | null): string {
    return `${window.location.pathname}${id ? `?${PARAM}=${id}` : ""}`;
}

const id = new URLSearchParams(window.location.search).get(PARAM);
const chosen = TUTORIALS.find((entry) => entry.id === id);

/** Links without a tutorial predate the catalog and addressed the original C# edition. */
export const retiredTutorialName =
    id === "csharp" || (id === null && window.location.hash.startsWith("#/")) ? "C#" : id === "react" ? "React TypeScript" : null;

/** Whether the address names no tutorial, so the app shows the front page. */
export const onFrontPage = chosen === undefined;

/** The tutorial the address names. On the front page, where nothing uses it, the first one stands in. */
export const tutorial: Tutorial = chosen ?? TUTORIALS[0];
