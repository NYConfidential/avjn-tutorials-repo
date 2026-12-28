/** On a phone the header is one bar that stays at the top: its buttons close on the first scroll and only a tap brings them back. */
import { expect, openPlace, test } from "./fixtures.ts";

test("a phone's header closes on the first scroll and stays closed until tapped", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 600, "wider screens keep the buttons beside the title");
    await openPlace(page, "3.2.2");
    await page.evaluate(() => window.scrollTo(0, 0));

    const header = page.locator(".app-header");
    const more = page.getByRole("button", { name: "App buttons" });
    const search = header.getByRole("button", { name: "Search", exact: true });
    // Where a line of the lesson is on the screen.
    const line = page.locator(".app-main .subsection p").first();
    const at = () => line.evaluate((element) => element.getBoundingClientRect().top);
    await expect(search).toBeVisible();
    const start = await at();

    // Closing the row moves nothing: the text has gone up by just what was scrolled.
    await page.evaluate(() => window.scrollTo(0, 200));
    await expect(search).toBeHidden();
    expect((await header.boundingBox())?.y).toBe(0);
    await expect.poll(async () => Math.abs((await at()) - (start - 200))).toBeLessThan(2);

    // The top of the page leaves it closed.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await expect(search).toBeHidden();

    await more.click();
    await expect(search).toBeVisible();
    await header.locator(".app-title").click();
    await expect(search).toBeHidden();

    // Opened further down, the next scroll closes it, up as well as down.
    await page.evaluate(() => window.scrollTo(0, 600));
    await more.click();
    await page.waitForTimeout(200);
    await expect(search).toBeVisible();
    await page.evaluate(() => window.scrollBy(0, -100));
    await expect(search).toBeHidden();
});

test("a phone's header closes when Search opens", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 600, "wider screens keep the buttons beside the title");
    await openPlace(page, "3.2.2");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator(".app-header").getByRole("button", { name: "Search", exact: true }).click();
    await expect(page.locator(".page-search .searchbox-card")).toBeInViewport();
    await expect(page.getByRole("button", { name: "App buttons" })).toHaveAttribute("aria-expanded", "false");
});
