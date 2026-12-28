import { SIDEBAR_MAX, SIDEBAR_MIN, sidebarMax, useSidebarOpen, useSidebarWidth } from "./useSidebarWidth";
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const WIDTH = "csharp-tutorial:sidebar-width";
const OPEN = "csharp-tutorial:sidebar-open";
const stacked = () => vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);

afterEach(() => vi.unstubAllGlobals());

describe("the menu's width", () => {
    it("is never more than half the window", () => {
        vi.stubGlobal("innerWidth", 800);
        expect(sidebarMax()).toBe(400);
        vi.stubGlobal("innerWidth", 100);
        expect(sidebarMax()).toBe(SIDEBAR_MIN);
        vi.stubGlobal("innerWidth", 4000);
        expect(sidebarMax()).toBe(SIDEBAR_MAX);
    });

    it("is kept between visits, within its limits", () => {
        vi.stubGlobal("innerWidth", 1600);
        const first = renderHook(() => useSidebarWidth());
        expect(first.result.current[0]).toBe(340);

        act(() => first.result.current[1](10));
        expect(first.result.current[0]).toBe(SIDEBAR_MIN);
        act(() => first.result.current[1](450.4));

        expect(renderHook(() => useSidebarWidth()).result.current[0]).toBe(450);
        localStorage.setItem(WIDTH, "9999");
        expect(renderHook(() => useSidebarWidth()).result.current[0]).toBe(SIDEBAR_MAX);
    });
});

describe("whether the menu is shown", () => {
    it("is kept between visits beside the lesson", () => {
        const { result } = renderHook(() => useSidebarOpen());
        expect(result.current[0]).toBe(true);

        act(() => result.current[1](false));

        expect(localStorage.getItem(OPEN)).toBe("false");
        expect(renderHook(() => useSidebarOpen()).result.current[0]).toBe(false);
    });

    it("is open on a phone unless the address names a place", () => {
        stacked();
        localStorage.setItem(OPEN, "false");
        expect(renderHook(() => useSidebarOpen()).result.current[0]).toBe(true);

        window.history.replaceState(null, "", "#/1.1.1");
        expect(renderHook(() => useSidebarOpen()).result.current[0]).toBe(false);
    });
});
