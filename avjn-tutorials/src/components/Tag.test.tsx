import { Tag } from "./Tag";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

const component = (text: string) => screen.getByText(text).getAttribute("data-component");

describe("Tag", () => {
    it("names an element by the path of the tags around it, through fragments, once when nested", () => {
        render(
            <Tag name="App">
                <>
                    <Tag name="Menu">
                        <ul>
                            <Tag name="Item">
                                <li>
                                    outer
                                    <Tag name="Item">
                                        <span>inner</span>
                                    </Tag>
                                </li>
                            </Tag>
                        </ul>
                    </Tag>
                </>
            </Tag>,
        );
        expect(component("outer")).toBe("App.Menu.Item");
        expect(component("inner")).toBe("App.Menu.Item");
    });
});
