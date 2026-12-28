import { CURRICULUM } from "../../test/content";
import { listPages } from "../outline/pages";
import { PageCheck } from "./PageCheck";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

const pages = listPages(CURRICULUM.modules);

describe("PageCheck", () => {
    it("gives the date the code was last run, or nothing", () => {
        render(<PageCheck page={pages[0]} />);
        expect(screen.getByText("24 December 2026")).toHaveAttribute("datetime", "2026-12-24");
        expect(render(<PageCheck page={pages.at(-1)!} />).container).toBeEmptyDOMElement();
    });
});
