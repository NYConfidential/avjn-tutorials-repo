import { breakable } from "./breakable";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

/** The pieces the text can wrap between. */
function pieces(text: string, splitNames = false) {
    const { container } = render(<p>{breakable(text, splitNames)}</p>);
    return container.querySelector("p")!.innerHTML.split("<wbr>").join("|").replaceAll("&lt;", "<").replaceAll("&gt;", ">");
}

describe("breakable", () => {
    it("breaks after a dot, a bracket, a comma and a generic's opening", () => {
        expect(pieces("Task.Run(a,b) of List<T>")).toBe("Task.|Run(|a,|b) of List<|T>");
    });

    it("leaves numbers and ordinary sentences whole", () => {
        expect(pieces("C# 12.5, new. Then more.")).toBe("C# 12.5, new. Then more.");
    });

    it("breaks a very long name between its words only when asked", () => {
        expect(pieces("CancellationTokenSource")).toBe("CancellationTokenSource");
        expect(pieces("A CancellationTokenSource", true)).toBe("A Cancellation|Token|Source");
    });
});
