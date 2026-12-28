import type { TypeDeclaration } from "../../types/lesson";
import type { Context } from "./methodMentions";
import { typeMentions } from "./typeMentions";
import { describe, expect, it } from "vitest";

const type = (name: string, members: string, namespace = "System") =>
    ({ type: name, namespace, language: "csharp", code: `public class ${name}\n{\n${members}\n}` }) as TypeDeclaration;

const stack = type("Stack<T>", "    public void Push(T item);\n    public bool TryPop(out T result);");
const text = type("string", "    public static string Join(string separator, string[] values);");
const math = type("Math", "    public static int Max(int a, int b);");

const context: Context = { titles: "", code: "", prose: "", declared: [] };

function mentions(prose: string, declarations: TypeDeclaration[], more: Partial<Context> = {}) {
    return typeMentions(prose, declarations, new Set(), new Set(), { ...context, ...more }).map((m) =>
        prose.slice(m.start, m.end),
    );
}

describe("typeMentions", () => {
    it("links a type's first mention only, with its type arguments", () => {
        expect(mentions("A Stack<int> here, and a Stack<T> there.", [stack])).toEqual(["Stack<int>"]);
    });

    it("links a member named with its type", () => {
        expect(mentions("Call string.Join to glue them.", [text])).toEqual(["string.Join"]);
        expect(mentions("Call Math.Max here.", [math])).toEqual(["Math.Max"]);
    });

    it("takes a plain English word for itself", () => {
        expect(mentions("Math is fun.", [math])).toEqual([]);
        expect(mentions("Read the string again.", [text])).toEqual([]);
        expect(mentions("Request-Math header", [math])).toEqual([]);
    });

    it("reads the word as the type when bold, or written with its namespace", () => {
        expect(mentions("Use System.Math here.", [math])).toEqual(["System.Math"]);
        expect(mentions("Math", [math], { bold: true, block: "**Math** covers it" })).toEqual(["Math"]);
    });

    it("links a method named without its type", () => {
        expect(mentions("TryPop returns false when empty.", [stack])).toEqual(["TryPop"]);
        expect(mentions("Call Push() again.", [stack])).toEqual(["Push"]);
    });

    it("leaves a name that could be two types' alone", () => {
        const queue = type("Queue<T>", "    public bool TryPop(out T result);");
        const unresolved: { name: string; types: string[] }[] = [];

        const found = typeMentions("TryPop is safe.", [stack, queue], new Set(), new Set(), context, unresolved);

        expect(found).toEqual([]);
        expect(unresolved).toEqual([{ name: "TryPop", types: ["Stack<T>", "Queue<T>"] }]);
    });

    it("picks between two types by the code that calls the method", () => {
        const queue = type("Queue<T>", "    public bool TryPop(out T result);");
        const code = "var jobs = new Queue<int>();\njobs.TryPop(out var x);";

        const [found] = typeMentions("TryPop is safe.", [stack, queue], new Set(), new Set(), { ...context, code });

        expect(found.declaration.type).toBe("Queue<T>");
    });
});
