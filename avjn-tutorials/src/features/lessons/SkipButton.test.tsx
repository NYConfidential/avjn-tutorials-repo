import { loadedStore, renderApp } from "../../test/content";
import { SkipButton } from "./SkipButton";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

function skip(id: string) {
    const onPick = vi.fn();
    const view = renderApp(<SkipButton id={id} onPick={onPick} />);
    return { onPick, ...view };
}

describe("SkipButton", () => {
    it.each([
        ["1.1.1.1.1", "s1.2", "1.1.1.1.2"],
        ["1.1.1.1.2", "S2", "1.1.1.2"],
        ["1.1.1.2.1", "T2", "1.1.2"],
    ])("leads from %s to %s", (id, label, target) => {
        const { store, onPick } = skip(id);
        fireEvent.click(screen.getByRole("button", { name: new RegExp(`go to ${label},`) }));
        expect(store.getState().curriculum.selectedNodeId).toBe(target);
        expect(onPick).toHaveBeenCalled();
    });

    it("shows nothing on the very last subsection", () => {
        const store = loadedStore();
        const data = store.getState().curriculum.data!;
        const curriculum = { ...data, modules: [data.modules[0]] };
        const { container } = renderApp(<SkipButton id="1.1.2.1.1" onPick={() => {}} />, loadedStore(curriculum));
        expect(container).toBeEmptyDOMElement();
    });
});
