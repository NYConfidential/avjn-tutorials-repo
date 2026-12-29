import { MyThemes } from "./MyThemes";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const RED = "#cc2222,#cc2222,100,0,90";

beforeEach(() => localStorage.clear());

function show(value: string) {
    const onApply = vi.fn();
    const onDelete = vi.fn();
    const view = render(<MyThemes value={value} onApply={onApply} onDelete={onDelete} />);
    return { onApply, onDelete, view };
}

const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

function save(name: string) {
    press("Save as theme");
    fireEvent.change(screen.getByRole("textbox", { name: "Theme name" }), { target: { value: name } });
    press("Save");
}

describe("MyThemes", () => {
    it("has nothing to save while everything is the default", () => {
        show("");
        expect(screen.getByRole("button", { name: "Save as theme" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "My themes" })).toBeDisabled();
    });

    it("saves the colors under a name, applies them from the list and deletes them after a yes", () => {
        const first = show(RED);
        save("Brick");
        first.view.unmount();

        const { onApply, onDelete, view } = show("");
        press("My themes");
        press("Brick");
        expect(onApply).toHaveBeenCalledWith(RED);

        view.rerender(<MyThemes value={RED} onApply={onApply} onDelete={onDelete} />);
        press("Delete");
        press("No");
        expect(onDelete).not.toHaveBeenCalled();
        press("Delete");
        press("Yes");
        expect(onDelete).toHaveBeenCalled();
        expect(screen.getByRole("button", { name: "My themes" })).toBeDisabled();
    });

    it("takes no name twice", () => {
        show(RED);
        save("Brick");
        press("Save as theme");
        fireEvent.change(screen.getByRole("textbox", { name: "Theme name" }), { target: { value: "brick " } });
        expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
        expect(screen.getByText("That name is taken.")).toBeInTheDocument();
    });
});
