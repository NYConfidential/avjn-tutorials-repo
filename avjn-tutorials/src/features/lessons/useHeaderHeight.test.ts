import { FakeObserver, stubObservers } from "../../test/hooks";
import { useHeaderHeight } from "./useHeaderHeight";
import { render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(stubObservers);
afterEach(() => vi.unstubAllGlobals());

function Part() {
    const { ref, headerRef } = useHeaderHeight();
    return createElement("section", { ref }, createElement("header", { ref: headerRef }));
}

describe("useHeaderHeight", () => {
    it("keeps the header's height on its part until it leaves", () => {
        const { container, unmount } = render(createElement(Part));
        Object.defineProperty(container.querySelector("header"), "offsetHeight", { value: 64 });
        const [observer] = FakeObserver.made;

        observer.callback([]);

        expect(container.querySelector("section")!.style.getPropertyValue("--head-height")).toBe("64px");
        unmount();
        expect(observer.disconnected).toBe(true);
    });
});
