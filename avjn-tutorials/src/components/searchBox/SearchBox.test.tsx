import { stubLayout } from "../../test/content";
import { FakeObserver, stubObservers } from "../../test/hooks";
import { SearchBox } from "./SearchBox";
import { fireEvent, render, screen } from "@testing-library/react";
import { type ComponentProps, useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const screenIs = vi.hoisted(() => ({ phone: false }));
vi.mock("../../app/screen", () => ({ PHONE_QUERY: "(max-width: 600px)", isPhone: () => screenIs.phone }));

beforeEach(() => {
    stubLayout();
    stubObservers();
    screenIs.phone = false;
    return () => vi.unstubAllGlobals();
});

function show(value = "", over: Partial<ComponentProps<typeof SearchBox>> = {}) {
    const handlers = { onChange: vi.fn(), onClose: vi.fn(), onStep: vi.fn() };

    function Box() {
        const [text, setText] = useState(value);
        return (
            <SearchBox
                title="Search"
                label="Search it"
                inputId="box"
                value={text}
                minLength={2}
                canStep
                status="1 of 3"
                options={{ summary: "Contains", content: <p>The options</p> }}
                footer={<p>The footer</p>}
                {...handlers}
                onChange={(next) => {
                    setText(next);
                    handlers.onChange(next);
                }}
                {...over}
            />
        );
    }

    const view = render(<Box />);
    return { ...handlers, ...view, input: screen.getByRole("searchbox", { name: "Search it" }) };
}

const button = (name: string) => screen.getByRole("button", { name });
const options = () => screen.queryByText("The options");

describe("SearchBox", () => {
    it("asks for enough characters, with the options open until typing starts", () => {
        const { input, onChange } = show();
        expect(screen.getByRole("status")).toHaveTextContent("Type 2 or more characters.");
        expect(options()).toBeInTheDocument();
        fireEvent.change(input, { target: { value: "ab" } });
        expect(onChange).toHaveBeenCalledWith("ab");
        expect(screen.getByRole("status")).toHaveTextContent("1 of 3");
        expect(options()).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: /Options/ }));
        expect(options()).toBeInTheDocument();
    });

    it("steps through the matches by its buttons and Enter, closing the options", () => {
        const { input, onStep } = show();
        fireEvent.click(button("Next match"));
        expect(options()).not.toBeInTheDocument();
        fireEvent.click(button("Previous match"));
        fireEvent.keyDown(input, { key: "Enter" });
        fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
        fireEvent.keyDown(input, { key: "a" });
        expect(onStep.mock.calls).toEqual([[1], [-1], [1], [-1]]);
    });

    it("clears the box on Escape, and closes on the next one", () => {
        const { input, onChange, onClose } = show("ab");
        fireEvent.keyDown(input, { key: "Escape" });
        expect(onChange).toHaveBeenCalledWith("");
        expect(onClose).not.toHaveBeenCalled();
        fireEvent.keyDown(input, { key: "Escape" });
        fireEvent.click(button("Close search"));
        expect(onClose).toHaveBeenCalledTimes(2);
    });

    it("has first, last and the button between on a second row when paged", () => {
        const paged = {
            between: { label: "Elsewhere (8)", onClick: vi.fn() },
            onFirst: vi.fn(),
            onLast: vi.fn(),
            atFirst: true,
            atLast: false,
        };

        show("ab", { paged });
        expect(button("First match")).toBeDisabled();
        fireEvent.click(button("Last match"));
        fireEvent.click(button("Elsewhere (8)"));
        expect(paged.onLast).toHaveBeenCalled();
        expect(paged.between.onClick).toHaveBeenCalled();
    });

    it("can't step with nothing to step to, and shows a warning", () => {
        show("ab", { canStep: false, warning: "Nothing to search." });
        expect(button("Next match")).toBeDisabled();
        expect(screen.getByRole("alert")).toHaveTextContent("Nothing to search.");
    });

    it("comes to the top from its header, and leaves its height for the page", () => {
        show();
        vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(120);
        FakeObserver.made[0].callback([]);
        const host = screen.getByRole("search").parentElement!;
        expect(host.style.getPropertyValue("--search-height")).toBe("120px");
        fireEvent.click(button("Search: move to the top"));
        expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ block: "start" });
    });

    it("drops its header and footer on a phone once there is enough to search", () => {
        screenIs.phone = true;
        const { input } = show();
        expect(screen.getByText("The footer")).toBeInTheDocument();
        fireEvent.change(input, { target: { value: "ab" } });
        expect(screen.queryByText("The footer")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Search: move to the top" })).not.toBeInTheDocument();
        expect(button("Close search")).toBeInTheDocument();
    });
});
