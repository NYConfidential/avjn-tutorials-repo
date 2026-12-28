import type { ContentNode, TypeDeclaration } from "../../types/lesson";
import { comeBack, forgetVisit, onTypeVisit, topicTypes, typeAnchorId, typeLabel, typeNamed, visitType } from "./topicTypes";
import { describe, expect, it, vi } from "vitest";

const declare = (type: string, code = "", namespace?: string, language = "csharp") =>
    ({ type, code, namespace, language }) as TypeDeclaration;

const block = (...members: string[]) => ["class List", "{", ...members, "}"].join("\n");

const topic = (...declarations: TypeDeclaration[]) =>
    ({
        level: "topic",
        children: declarations.map((d) => ({ level: "subsection", declarations: [d] })),
    }) as unknown as ContentNode;

describe("topicTypes", () => {
    it("lists each type once, with every member any subsection shows, overloads together", () => {
        const [list, ...rest] = topicTypes(
            topic(
                declare("List<T>", block("    int Count;", "    void Add(T item);", "    // … other members")),
                declare("List<T>", block("    void Add(int n);", "    // … more overloads", "    // … other members")),
            ),
        );

        expect(rest).toEqual([]);
        expect(list.code).toBe(
            block(
                "    int Count;",
                "",
                "    void Add(T item);",
                "    void Add(int n);",
                "    // … more overloads",
                "",
                "    // … other members",
            ),
        );
    });

    it("drops the note of other members once one declaration shows them all", () => {
        const [list] = topicTypes(
            topic(declare("List", block("    int A;", "    // … other members")), declare("List", block("    int B;"))),
        );

        expect(list.code).toBe(block("    int A;", "    int B;"));
    });
});

describe("type names", () => {
    it("labels a type by where it comes from", () => {
        expect(typeLabel(declare("int", "", "System"))).toBe("System: int");
        expect(typeLabel(declare("Props", "", undefined, "typescript"))).toBe("Props");
        expect(typeLabel(declare("Person", "// Generated from: record Person"))).toBe("Compiler-generated: record Person");
        expect(typeLabel(declare("Odd", ""))).toBe("Compiler-generated: Odd");
        expect(typeAnchorId("1.1.1", declare("List<T>", "", "System"))).toBe("1.1.1-type-System-List-T-");
    });

    it("prefers the type written, then the generic one", () => {
        const plain = declare("Task", "", "System");
        const generic = declare("Task<T>", "", "System");

        expect(typeNamed("Task", [generic, plain])).toBe(plain);
        expect(typeNamed("Task<int>", [plain, generic])).toBe(generic);
        expect(typeNamed("System.Task", [plain])).toBe(plain);
        expect(typeNamed("List", [plain])).toBeUndefined();
    });
});

describe("visiting a type", () => {
    const declaration = declare("int", "", "System");

    function page() {
        document.body.innerHTML = `<div id="${typeAnchorId("1.1.1", declaration)}"></div><a>link</a>`;
        const link = document.querySelector("a")!;
        link.scrollIntoView = vi.fn();
        return link;
    }

    it("tells the page of the visit, and of its end when the reader goes elsewhere", () => {
        const seen = vi.fn();
        onTypeVisit(seen);
        const link = page();

        visitType(declaration, "1.1.1.1.1", link);
        expect(seen).toHaveBeenLastCalledWith(expect.objectContaining({ from: "1.1.1.1.1", link }));

        forgetVisit();
        expect(seen).toHaveBeenLastCalledWith(null);
    });

    it("comes back once however many types were visited", () => {
        const seen = vi.fn();
        onTypeVisit(seen);
        const link = page();
        visitType(declaration, "1.1.1.1.1", link);
        visitType(declaration, "1.1.1.1.2", link);
        seen.mockClear();

        comeBack();

        expect(seen.mock.calls).toEqual([[null]]);
    });

    it("does nothing for a type the page doesn't list", () => {
        const seen = vi.fn();
        onTypeVisit(seen);

        visitType(declare("Gone"), "1.1.1.1.1", page());

        expect(seen).not.toHaveBeenCalled();
    });
});
