import { highlightCode, indentsWide, splitLines, stripTags } from "./highlight";
import { describe, expect, it } from "vitest";

const render = (code: string, language = "csharp") =>
    Object.assign(document.createElement("code"), { innerHTML: highlightCode(code, language)! });

describe("highlightCode", () => {
    it("keeps the text as written, so a copy is the same code", () => {
        const code = 'class A\n{\n\n    var s = x.ToString("a.b(c)");\n}';

        expect(render(code).textContent).toBe(code);
    });

    it("escapes the code", () => {
        expect(render("<script>alert(1)</script>", "html").querySelector("script")).toBeNull();
    });

    it("leaves a language without a grammar to the caller", () => {
        expect(highlightCode("x", "cobol")).toBeNull();
        expect(highlightCode("const a = 1", "tsx")).toContain("hljs-keyword");
    });

    it("lets a long line wrap between names, not inside a string", () => {
        const html = highlightCode('Console.WriteLine("a.b");', "csharp")!;

        expect(html).toContain(".<wbr>WriteLine");
        expect(html).toContain("a.b");
    });

    it("marks each line's indent, comments and blank lines", () => {
        const lines = render("// note\n\n    int x;").querySelectorAll(".code-line");

        expect([...lines].map((line) => line.className)).toEqual([
            "code-line wide code-comment",
            "code-line blank wide",
            "code-line wide",
        ]);
        expect(lines[2].querySelector(".code-indent")?.textContent).toBe("    ");
    });

    it("folds a long comment behind its first line", () => {
        const html = highlightCode("x", "csharp", () => [{ indent: "  ", lines: ["one", "two"] }])!;
        const box = Object.assign(document.createElement("code"), { innerHTML: html });

        expect(box.querySelector("button.note-fold")?.textContent).toContain("/*");
        expect(box.querySelector(".note-body")?.textContent).toContain("two");
        expect(box.textContent).toContain("*/");
    });
});

describe("indentsWide", () => {
    it("is false once a line is indented by less than four", () => {
        expect(indentsWide("a\n    b\n * c")).toBe(true);
        expect(indentsWide("a\n  b")).toBe(false);
    });
});

describe("splitLines", () => {
    it("closes and reopens a span that runs over a line break", () => {
        const lines = splitLines('<span class="c">/* a\nb */</span>');

        expect(lines).toEqual(['<span class="c">/* a</span>', '<span class="c">b */</span>']);
        expect(lines.map(stripTags)).toEqual(["/* a", "b */"]);
    });
});
