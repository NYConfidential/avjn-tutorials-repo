/** A section header's title brings that header to the top of the screen; its badge still opens the menu. */
import { expect, openPlace, test } from "./fixtures.ts";

test("a section's title scrolls its header to the top", async ({ page }) => {
    await openPlace(page, "3.2.2");
    const section = page.locator('section[id="3.2.2.1"]');
    const header = section.locator(":scope > .level-head");
    const title = header.getByRole("button", { name: "Working with bits" });
    const top = () => header.evaluate((element) => element.getBoundingClientRect().top);

    // Where the scrolling area starts: the screen's top, under the header's bar on a phone or an upright tablet, or the
    // lesson pane's on a wide screen.
    const width = page.viewportSize()?.width ?? 0;
    const whole = width > 600 && width <= 800;
    const bar = whole ? (await page.locator(".app-header").boundingBox())!.height : width <= 600 ? 29 : 0;

    const start = await page
        .locator(".app-main")
        .evaluate((main, bar) => (getComputedStyle(main).overflowY === "visible" ? bar : main.getBoundingClientRect().top), bar);

    await title.scrollIntoViewIfNeeded();
    expect((await top()) - start).toBeGreaterThan(60);
    await title.click();
    await expect.poll(async () => Math.abs((await top()) - start)).toBeLessThan(2);
});
