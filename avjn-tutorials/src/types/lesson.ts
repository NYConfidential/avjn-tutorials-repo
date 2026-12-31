import type { Visual } from "../features/visuals/visualModel";

/**
 * Shape of a module content file in public/content/<tutorial>/lessons/, e.g. module-13.json.
 * The file is a tree: module → lesson → topic → section → subsection.
 * Modules, lessons and topics may carry introductions. Subsections carry detailed teaching content.
 */

export type ContentLevel = "module" | "lesson" | "topic" | "section" | "subsection";

export type BranchLevel = Exclude<ContentLevel, "subsection">;

interface NodeBase {
    /** Dotted, stable ID that shows the node's place, e.g. "13.1.1.1.1". Links depend on it. */
    id: string;
    title: string;
    /** ID of the enclosing node; null only for the module root. */
    parentId: string | null;
    /** Optional instructional visuals on sections and subsections. */
    visuals?: Visual[];
}

export interface BranchNode extends NodeBase {
    level: BranchLevel;
    /** A lesson's goal in one sentence. Kept in the content, not shown in the app. */
    goal?: string;
    /** Introduces a module, lesson or topic. Kept in the content, not shown in the app yet. */
    introduction?: string;
    children: ContentNode[];
}

export interface CodeExample {
    title: string;
    /** "csharp" in most of the C# tutorial; "text" for a prompt or plain output. */
    language: string;
    code: string;
    expectedOutput?: string;
    runnable?: boolean;
    /** Put a jump button after this one-based, blank-line-separated explanation block. */
    linkAfter?: number;
}

/**
 * How a type the subsection teaches is declared: by a .NET library, as its reference assembly has it, or by the
 * compiler, for a record, delegate, closure and the like. Signatures only, no bodies.
 */
export interface TypeDeclaration {
    /** The type's name, e.g. "ValueTuple<T1, T2>". */
    type: string;
    /** The library type's namespace; absent for what the compiler generates. */
    namespace?: string;
    language: string;
    /** A library type's is kept once, in the tutorial's types.json, and filled in when a module is loaded. */
    code: string;
}

export interface Exercise {
    prompt: string;
    starterCode: string;
    hints: string[];
}

export interface QuizQuestion {
    /** Stable ID, e.g. "13.1.1.1.1-q1". Answers are saved by it. */
    id: string;
    question: string;
    options: string[];
    /** Index into options of the correct answer. */
    answerIndex: number;
    explanation?: string;
}

export interface Source {
    name: string;
    url: string;
    license: string;
}

export interface SubsectionNode extends NodeBase {
    level: "subsection";
    /** A senior engineer likely knows this. The page does not display this flag. */
    basic?: boolean;
    explanation: string;
    /** Listed at the top of the topic's page, each type once; the subsection links to them by name. */
    declarations?: TypeDeclaration[];
    codeExamples: CodeExample[];
    pitfalls: string[];
    exercise: Exercise;
    quiz: QuizQuestion[];
    sources: Source[];
}

export type ContentNode = BranchNode | SubsectionNode;

/** The root of a module content file. */
export interface ModuleContent extends BranchNode {
    /** Set when the API was chosen and this came from the file instead. */
    fromFiles?: boolean;
    level: "module";
    parentId: null;
}

export function isSubsection(node: ContentNode): node is SubsectionNode {
    return node.level === "subsection";
}
