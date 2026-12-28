import { appStore, renderApp, stubLayout } from "../../test/content";
import { FakeObserver, stubObservers } from "../../test/hooks";
import { MenuPreview } from "./MenuPreview";
import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
    stubLayout();
    stubObservers();
    // The sample is 200 px tall of 300, at no zoom.
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(200);
    vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(300);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ height: 200 } as DOMRect);
    return () => vi.unstubAllGlobals();
});

function show() {
    const view = renderApp(<MenuPreview />, appStore());
    const sample = screen.getByRole("group", { name: "Menu preview" });
    const handle = screen.getByRole("separator", { name: "Resize menu preview" });
    const height = () => sample.style.getPropertyValue("--preview-height");
    return { sample, handle, height, ...view };
}

/** A pointer event with a button and a height on the screen, which jsdom's own lacks. */
function pointer(type: string, clientY: number, button = 0) {
    return Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true, clientY, button }), { pointerId: 1 });
}

describe("MenuPreview", () => {
    it("shows one branch of a menu, down to the subsections", () => {
        show();
        expect(screen.getByText("Methods and classes")).toBeInTheDocument();
        expect(screen.getByText("Numbers")).toBeInTheDocument();
    });

    it("sticks under the Options tabs", () => {
        renderApp(
            <div className="font-settings">
                <div className="font-tabs" />
                <MenuPreview />
            </div>,
            appStore(),
        );
        const sample = document.querySelector<HTMLElement>(".menu-preview-frame")!;
        FakeObserver.made.at(-1)!.callback([]);
        expect(sample.style.top).toBe("200px");
    });

    it("is made taller or shorter with the keys, within its limits, and keeps the height", () => {
        const { handle, height, unmount } = show();
        const press = (key: string) => fireEvent.keyDown(handle, { key });
        expect(height()).toBe("");
        press("ArrowDown");
        expect(height()).toBe("224px");
        press("ArrowUp");
        expect(height()).toBe("176px");
        press("Home");
        expect(height()).toBe("60px");
        press("End");
        expect(height()).toBe("302px");
        press("x");
        expect(height()).toBe("302px");
        unmount();
        expect(show().height()).toBe("302px");
    });

    it("is dragged by the bar under it", () => {
        const { handle, height } = show();
        handle.setPointerCapture = vi.fn();
        fireEvent(handle, pointer("pointerdown", 100, 2));
        fireEvent(handle, pointer("pointermove", 150));
        expect(height()).toBe("");
        fireEvent(handle, pointer("pointerdown", 100));
        fireEvent(handle, pointer("pointermove", 150));
        expect(height()).toBe("250px");
        fireEvent(handle, pointer("pointerup", 150));
        fireEvent(handle, pointer("pointermove", 180));
        expect(height()).toBe("250px");
    });
});
