import type { CodeExample, Source } from "./lesson";

/** Advice from experience. It is kept once, and shown in every subsection it names and on its subject's page. */
export interface Practice {
    /** Permanent, such as "practice-1". */
    id: string;
    title: string;
    explanation: string;
    codeExamples: CodeExample[];
    pitfalls: string[];
    sources: Source[];
    /** The subsections that show it. */
    refs: string[];
}

/** The practices of one subject, listed on a topic page of their own. */
export interface PracticeSubject {
    /** The topic that lists them. */
    page: string;
    practices: Practice[];
}
