import { richText } from "./RichText";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("richText", () => {
    it("makes paragraphs, both kinds of list and bold, telling the caller what is bold", () => {
        const bold: string[] = [];

        const { container } = render(
            <>
                {richText("One **two** three\n\n- a\n- b\n\n1. c", (text, isBold) => {
                    if (isBold) {
                        bold.push(text);
                    }
                    return text;
                })}
            </>,
        );

        expect(container.querySelector("p")).toHaveTextContent("One two three");
        expect(container.querySelectorAll("ul li")).toHaveLength(2);
        expect(container.querySelectorAll("ol li")).toHaveLength(1);
        expect(screen.getByText("two").closest("strong")).not.toBeNull();
        expect(bold).toEqual(["two"]);
    });
});
