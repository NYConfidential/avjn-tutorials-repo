import { clearMember, findMember, highlightMember } from "./memberTargets";
import { describe, expect, it, vi } from "vitest";

const CODE = `public class Stack<T> : IEnumerable<T>
{
    public int Count { get; }
    public void Push(T item);

    public bool TryPop(
        [MaybeNullWhen(false)] out T result);
    // Peek: see below
}`;

const found = (name: string, code = CODE) => {
    const at = findMember(code, name);
    return at && code.slice(at.start, at.end);
};

describe("findMember", () => {
    it("marks a member's whole signature", () => {
        expect(found("Count")).toBe("public int Count { get; }");
        expect(found("Push")).toBe("public void Push(T item);");
        expect(found("TryPop")).toBe("public bool TryPop(\n        [MaybeNullWhen(false)] out T result);");
    });

    it("takes no parameter, base type or comment for a member", () => {
        expect(found("item")).toBeNull();
        expect(found("IEnumerable")).toBeNull();
        expect(found("Peek")).toBeNull();
    });

    it("ends an enum's value at its comma", () => {
        expect(found("Red", "enum Color\n{\n    Red,\n    Green,\n}")).toBe("Red,");
    });
});

describe("highlightMember", () => {
    it("waits for the code to be on the page, then highlights the member", () => {
        vi.useFakeTimers();
        const set = vi.fn();
        vi.stubGlobal("CSS", { highlights: { set, delete: vi.fn() } });
        vi.stubGlobal(
            "Highlight",
            class {
                range: Range;
                constructor(range: Range) {
                    this.range = range;
                }
            },
        );
        const target = document.createElement("div");

        highlightMember(target, "Push");
        target.innerHTML = '<pre class="code-island"><code></code></pre>';
        target.querySelector("code")!.textContent = CODE;
        vi.advanceTimersByTime(100);

        expect(set.mock.calls[0][1].range.toString()).toBe("public void Push(T item);");
        clearMember();
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });
});
