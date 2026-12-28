import { FullScreenButton } from "./FullScreenButton";
import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";

describe("FullScreenButton", () => {
    it("names what it shows and hands its element to the view", () => {
        const onClick = vi.fn();
        const opener = createRef<HTMLButtonElement>();
        render(<FullScreenButton label="Example 2" opener={opener} onClick={onClick} />);
        const button = screen.getByRole("button", { name: "Show Example 2 full screen" });
        fireEvent.click(button);
        expect(onClick).toHaveBeenCalled();
        expect(opener.current).toBe(button);
    });
});
