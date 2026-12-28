import { appStore, renderApp, stubLayout } from "../../test/content";
import { GroupFields } from "./GroupFields";
import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

beforeEach(() => void stubLayout());

const settings = (store: ReturnType<typeof appStore>) => store.getState().fontSettings.current;
const show = (group: "menu" | "code" | "content") => renderApp(<GroupFields group={group} />, appStore());

describe("GroupFields", () => {
    it("has the menu's sample, row spacing and a size for each level", () => {
        const { store } = show("menu");
        expect(screen.getByRole("group", { name: "Menu items" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "More space between menu rows" }));
        expect(settings(store).rowSpacing).toBeGreaterThan(100);
        expect(screen.getByText("Custom")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Less space between menu rows" }));
        expect(settings(store).rowSpacing).toBe(100);
    });

    it("sets a font of the part's own and puts the default back", () => {
        const { store } = show("code");
        const select = screen.getByRole("combobox", { name: "Font" }) as HTMLSelectElement;
        const usual = select.value;
        const other = [...select.options].find((o) => o.value !== usual)!.value;
        fireEvent.change(select, { target: { value: other } });
        expect(settings(store).code.font).toBe(other);
        fireEvent.click(screen.getAllByRole("checkbox", { name: "Same as default" })[0]);
        expect(select.value).toBe(usual);
    });

    it("has the code settings", () => {
        const { store } = show("code");
        fireEvent.click(screen.getByRole("button", { name: "Format code for more characters a line" }));
        expect(settings(store).codeWidth).toBeGreaterThan(80);
        const lines = within(screen.getByRole("group", { name: "Long lines" })).getAllByRole("radio");
        const before = settings(store).codeLines;
        fireEvent.click(lines.find((radio) => !(radio as HTMLInputElement).checked)!);
        expect(settings(store).codeLines).not.toBe(before);
        const comments = within(screen.getByRole("group", { name: "Output comments" })).getAllByRole("radio");
        const was = settings(store).outputComments;
        fireEvent.click(comments.find((radio) => !(radio as HTMLInputElement).checked)!);
        expect(settings(store).outputComments).not.toBe(was);
        const full = screen.getByRole("checkbox", { name: "Full screen button on examples and exercises" });
        const had = settings(store).codeFullScreen;
        fireEvent.click(full);
        expect(settings(store).codeFullScreen).toBe(!had);
    });

    it("has the lesson's width and headers", () => {
        const { store } = show("content");
        const width = settings(store).contentWidth;
        fireEvent.click(screen.getByRole("button", { name: "Narrower lesson column" }));
        expect(settings(store).contentWidth).toBeLessThan(width);
        const fit = screen.getByRole("checkbox", { name: "Fit to screen" });
        const had = settings(store).fitScreen;
        fireEvent.click(fit);
        expect(settings(store).fitScreen).toBe(!had);
        expect(screen.getByRole("group", { name: "Headers" })).toBeInTheDocument();
    });

    it.each([
        ["menu", "Menu items", "itemSizes"],
        ["content", "Headers", "headerSizes"],
    ] as const)("changes a level's size, weight and badge on the %s tab", (group, label, sizes) => {
        const { store } = show(group);
        const levels = within(screen.getByRole("group", { name: label }));
        const before = JSON.stringify(settings(store));
        for (const button of levels.getAllByRole("button")) {
            fireEvent.click(button);
        }
        for (const select of levels.queryAllByRole("combobox") as HTMLSelectElement[]) {
            const other = [...select.options].find((o) => o.value !== select.value);
            if (other) {
                fireEvent.change(select, { target: { value: other.value } });
            }
        }
        expect(JSON.stringify(settings(store))).not.toBe(before);
        expect(settings(store)[sizes]).toBeDefined();
        for (const box of levels.queryAllByRole("checkbox")) {
            if (!(box as HTMLInputElement).checked) {
                fireEvent.click(box);
            }
        }
    });
});
