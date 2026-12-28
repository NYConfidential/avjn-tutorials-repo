import type { TypeDeclaration } from "../../types/lesson";
import { type Context, methodMentions } from "./methodMentions";
import { describe, expect, it } from "vitest";

const stack = {
    type: "Stack<T>",
    language: "csharp",
    code: "public class Stack<T>\n{\n    public Stack();\n    public void Push(T item);\n    public T Pop();\n    public T Peek();\n}",
} as TypeDeclaration;

const context: Context = { titles: "", code: "", prose: "", declared: [] };

const named = (text: string, code = "") =>
    methodMentions(text, [stack], new Set(), { ...context, code }, []).map((m) => m.member);

describe("methodMentions", () => {
    it("finds methods listed together", () => {
        expect(named("It has Push, Pop and Peek.")).toEqual(["Push", "Pop", "Peek"]);
    });

    it("takes a word that opens a sentence for English unless it is spoken of", () => {
        expect(named("Pop music is loud.")).toEqual([]);
        expect(named("Peek looks without removing.")).toEqual(["Peek"]);
    });

    it("leaves a method of the reader's own, and one inside a statement", () => {
        expect(named("Write a method Push here.")).toEqual([]);
        expect(named("x = Push(1)")).toEqual([]);
    });

    it("leaves a name the code calls on some other type", () => {
        expect(named("Then Push() runs.", "var list = new Basket();\nlist.Push(1);")).toEqual([]);
    });
});
