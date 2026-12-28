import { renderApp, startVisit } from "../../test/content";
import { writeVisitData } from "../navigation/history";
import { RefBack } from "./RefBack";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

describe("RefBack", () => {
    it("shows nothing when the place wasn't reached by a reference", () => {
        startVisit();
        expect(renderApp(<RefBack />).container).toBeEmptyDOMElement();
    });

    it("offers the way back by name, which goes Back in the browser", () => {
        startVisit();
        writeVisitData("refBack", "s3");
        const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
        renderApp(<RefBack />);
        fireEvent.click(screen.getByRole("button", { name: "Back to s3" }));
        expect(back).toHaveBeenCalled();
    });
});
