import { MyThemes } from "./MyThemes";
import type { Shared } from "./sharedThemes";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const RED = "#cc2222,#cc2222,100,0,90";
const NONE = { themes: [], global: null };

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

function show(value: string, start: Shared = NONE) {
    const onApply = vi.fn();
    const onDelete = vi.fn();
    const onGlobal = vi.fn();

    function Themes({ now }: { now: string }) {
        const [shared, setShared] = useState(start);
        return (
            <MyThemes
                value={now}
                onApply={onApply}
                onDelete={onDelete}
                shared={shared}
                onShared={setShared}
                onGlobal={onGlobal}
            />
        );
    }

    const view = render(<Themes now={value} />);
    return { onApply, onDelete, onGlobal, view, again: (now: string) => view.rerender(<Themes now={now} />) };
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

        const { onApply, onDelete, again } = show("");
        press("My themes");
        press("Brick");
        expect(onApply).toHaveBeenCalledWith(RED);

        again(RED);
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

    /** The site's /api/themes and the API behind it, taking every call. */
    function server() {
        const calls: { method: string; url: string; body?: unknown }[] = [];
        vi.stubGlobal("fetch", (url: string, init: RequestInit = {}) => {
            const method = init.method ?? "GET";
            const body: unknown = typeof init.body === "string" ? JSON.parse(init.body) : undefined;
            calls.push({ method, url, body });
            const answer = method === "POST" ? { ...(body as object), id: 7 } : { themes: [], current: { other: 1 } };
            return Promise.resolve(new Response(JSON.stringify(answer), { status: method === "POST" ? 201 : 200 }));
        });
        return calls;
    }

    it("saves a theme for all devices when Global is picked", async () => {
        const calls = server();
        show(RED);
        fireEvent.click(screen.getByRole("radio", { name: "Global" }));
        save("Brick");
        await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
        expect(calls).toEqual([expect.objectContaining({ method: "POST", url: "/api/themes" })]);
        expect(localStorage.getItem("my-themes")).toBeNull();
        // The drop-down names the theme in use.
        expect(screen.getByRole("button", { name: "Brick" })).toBeEnabled();
    });

    it("moves a theme of this device's to the database when marked G, and lists the G theme first", async () => {
        const calls = server();
        localStorage.setItem("my-themes", JSON.stringify([{ name: "Zinc", value: RED }]));
        const { onGlobal } = show("", { themes: [{ id: 1, name: "Apple", value: "#22aa88,#22aa88,100,0,90" }], global: 1 });
        press("My themes");
        fireEvent.click(screen.getByRole("radio", { name: "Zinc: global theme" }));
        await waitFor(() => expect(onGlobal).toHaveBeenCalledWith(RED));
        expect(calls.at(-1)).toEqual({
            method: "PUT",
            url: "/api/themes/current",
            body: { other: 1, globalThemeId: 7 },
        });
        expect(screen.getByRole("radio", { name: "Zinc: global theme" })).toBeChecked();
        expect(within(screen.getByRole("list")).getAllByRole("button")[0]).toHaveTextContent("Zinc");
        expect(localStorage.getItem("my-themes")).toBe("[]");
    });

    it("asks for a sign-in where the site refuses", async () => {
        vi.stubGlobal("fetch", () => Promise.resolve(new Response(null, { status: 401 })));
        show(RED);
        fireEvent.click(screen.getByRole("radio", { name: "Global" }));
        save("Brick");
        expect(await screen.findByRole("link", { name: "Sign in with GitHub" })).toBeInTheDocument();
    });
});
