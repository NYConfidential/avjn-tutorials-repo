/** Runs a hook with a store of its own, and stands in for the observers jsdom lacks. */
import assessmentsReducer from "../features/assessments/assessmentsSlice";
import lessonsReducer from "../features/content/lessonsSlice";
import curriculumReducer from "../features/curriculum/curriculumSlice";
import progressReducer from "../features/progress/progressSlice";
import searchReducer from "../features/search/searchSlice";
import fontSettingsReducer from "../features/settings/fontSettingsSlice";
import { configureStore } from "@reduxjs/toolkit";
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { vi } from "vitest";

export function newStore() {
    return configureStore({
        reducer: {
            curriculum: curriculumReducer,
            lessons: lessonsReducer,
            assessments: assessmentsReducer,
            search: searchReducer,
            progress: progressReducer,
            fontSettings: fontSettingsReducer,
        },
    });
}

export function renderStoreHook<Result, Props>(hook: (props: Props) => Result, props?: Props, store = newStore()) {
    const wrapper = ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>;
    return { store, ...renderHook(hook, { wrapper, initialProps: props as Props }) };
}

/** A ResizeObserver or IntersectionObserver that a test fires itself. */
export class FakeObserver {
    static made: FakeObserver[] = [];
    observed: Element[] = [];
    disconnected = false;
    callback: (entries: { isIntersecting: boolean }[]) => void;
    options?: { root?: Element | null };

    constructor(callback: FakeObserver["callback"], options?: FakeObserver["options"]) {
        this.callback = callback;
        this.options = options;
        FakeObserver.made.push(this);
    }

    observe(element: Element) {
        this.observed.push(element);
    }

    disconnect() {
        this.disconnected = true;
    }
}

/** Puts FakeObserver in place of both; vi.unstubAllGlobals() takes it away. */
export function stubObservers() {
    FakeObserver.made = [];
    vi.stubGlobal("ResizeObserver", FakeObserver);
    vi.stubGlobal("IntersectionObserver", FakeObserver);
}
