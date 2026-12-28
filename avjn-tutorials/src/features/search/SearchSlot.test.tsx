import { PageSearchSlot, SearchSlot } from "./SearchSlot";
import type { MenuSearch } from "./useMenuSearch";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("./SearchPanel", () => ({
    SearchPanel: ({ footer }: { footer: React.ReactNode }) => <div>Menu card {footer}</div>,
    MatchTotals: () => <p>Totals</p>,
}));
vi.mock("./PageSearch", () => ({ PageSearch: () => <p>Page card</p> }));

const search = { hits: [] } as unknown as MenuSearch;

describe("SearchSlot", () => {
    it("shows its actions alone until the search opens, then in the card's foot", async () => {
        const at = (open: boolean) => <SearchSlot open={open} search={search} found={[]} actions={<p>Actions</p>} />;
        const { rerender } = render(at(false));
        expect(screen.getByText("Actions")).toBeInTheDocument();
        expect(await screen.findByText("Totals")).toBeInTheDocument();
        rerender(at(true));
        expect(screen.getByText(/Menu card/)).toHaveTextContent("Menu card Actions");
    });

    it("shows the page's card only while open", async () => {
        const { rerender, container } = render(<PageSearchSlot open={false} onElsewhere={() => {}} />);
        expect(container).toBeEmptyDOMElement();
        rerender(<PageSearchSlot open onElsewhere={() => {}} />);
        expect(await screen.findByText("Page card")).toBeInTheDocument();
    });
});
