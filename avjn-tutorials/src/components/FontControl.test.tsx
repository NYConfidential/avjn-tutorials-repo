import { TEXT_FONTS } from "../features/settings/fonts";
import { FontControl } from "./FontControl";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

function show(follows?: boolean, badge = false) {
    const handlers = { onWeight: vi.fn(), onSize: vi.fn(), onDefault: vi.fn(), onBadge: vi.fn() };
    render(
        <FontControl
            title="Topic"
            font={TEXT_FONTS[0]}
            weight={400}
            size={100}
            min={50}
            max={150}
            step={10}
            follows={follows}
            badgeSize={badge ? { value: 100, onChange: handlers.onBadge, sign: "T" } : undefined}
            {...handlers}
        />,
    );
    return handlers;
}

describe("FontControl", () => {
    it("reports a new weight and size", () => {
        const { onWeight, onSize } = show();
        fireEvent.change(screen.getByRole("combobox", { name: "Topic weight" }), { target: { value: "700" } });
        fireEvent.click(screen.getByRole("button", { name: "Larger topic size" }));
        expect(onWeight).toHaveBeenCalledWith(700);
        expect(onSize).toHaveBeenCalledWith(110);
        expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    });

    it("sizes the badge apart from the text", () => {
        const { onBadge } = show(undefined, true);
        fireEvent.click(screen.getByRole("button", { name: "Smaller topic badge size" }));
        expect(onBadge).toHaveBeenCalledWith(90);
    });

    it("can put the default back only once it differs", () => {
        const { onDefault } = show(false);
        fireEvent.click(screen.getByRole("checkbox", { name: "Same as default" }));
        expect(onDefault).toHaveBeenCalled();
    });
});
