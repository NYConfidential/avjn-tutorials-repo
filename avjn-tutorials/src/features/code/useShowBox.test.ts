import { newStore, renderStoreHook } from "../../test/hooks";
import { queryChanged, searchOpened } from "../search/searchSlice";
import { showExamplesChanged } from "../settings/fontSettingsSlice";
import { type ShowBox, useShowBox } from "./useShowBox";
import { act } from "@testing-library/react";
import { describe, expect, it } from "vitest";

const example: ShowBox = { id: "1.1.1.1.1-example-1", kind: "example" };

const show = (box: ShowBox | undefined, text = "var span = 1;", store = newStore()) =>
    renderStoreHook(() => useShowBox(box, box?.id, text), undefined, store);

describe("useShowBox", () => {
    it("shows a box as the settings say until the reader chooses", () => {
        const { result, store } = show(example);
        const usual = result.current[0];

        act(() => result.current[1](!usual));

        expect(result.current[0]).toBe(!usual);
        expect(store.getState().progress.showChoices[example.id]).toMatchObject({ show: !usual });
    });

    it("forgets the choice once the setting is changed", () => {
        const { result, store } = show(example);
        act(() => result.current[1](false));

        act(() => void store.dispatch(showExamplesChanged(true)));

        expect(result.current[0]).toBe(true);
    });

    it("opens the box the address points at", () => {
        const store = newStore();
        show(example, "", store).result.current[1](false);
        window.history.replaceState(null, "", `#/${example.id}`);

        expect(show(example, "", store).result.current[0]).toBe(true);
    });

    it("opens a box that holds a match of the page search, which the reader can still hide", () => {
        const store = newStore();
        const { result } = show(example, "var span = 1;", store);
        act(() => result.current[1](false));

        act(() => {
            store.dispatch(searchOpened("page"));
            store.dispatch(queryChanged("span"));
        });
        expect(result.current[0]).toBe(true);

        act(() => result.current[1](false));
        expect(result.current[0]).toBe(false);
    });

    it("is always shown where there is nothing to hide", () => {
        expect(show(undefined).result.current[0]).toBe(true);
    });
});
