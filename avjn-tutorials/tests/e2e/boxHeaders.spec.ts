import { expect, test } from "./fixtures.ts";

test("an example's header comes to the top, stays pinned, and closes its box from there", async ({ page }) => {
    await page.goto("/?tutorial=csharp-v2#/1.1.1");
    const subsection = page.locator(".subsection").first();
    const header = subsection.locator(":scope > header");
    const caption = subsection.locator(":scope > figure.code-toggle > figcaption").first();
    const label = caption.locator("button.code-label");

    /** How far below the subsection's header the example's header stands. */
    const gap = async () => {
        const [above, own] = [await header.boundingBox(), await caption.boundingBox()];
        return Math.round(own!.y - (above!.y + above!.height));
    };

    await label.click();
    await expect(label).toHaveAttribute("aria-expanded", "true");
    await expect.poll(gap).toBeLessThanOrEqual(11);

    // Read on into the code: the header stays where it is, 5px below the subsection's.
    await page.mouse.move(200, 400);
    await caption.evaluate((bar) => {
        const main = bar.closest("main")!;
        const pane = getComputedStyle(main).overflowY !== "visible" ? main : window;
        pane.scrollBy({ top: 150 });
    });
    await expect.poll(async () => Math.abs((await gap()) - 5)).toBeLessThanOrEqual(2);

    // The first tap goes back to the start of the box, the next one closes it.
    await label.click();
    await expect(label).toHaveAttribute("aria-expanded", "true");
    await expect.poll(gap).toBeGreaterThanOrEqual(6);
    await label.click();
    await expect(label).toHaveAttribute("aria-expanded", "false");
});
