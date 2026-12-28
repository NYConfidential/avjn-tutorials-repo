/** On a phone the header is one bar that stays at the top: its buttons close on scrolling down and ▾ brings them back. */
import { expect, openPlace, test } from "./fixtures.ts";

test("a phone's header closes on scrolling down and opens with ▾", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 600, "wider screens keep the buttons beside the title");
    await openPlace(page, "3.2.2");
    await page.evaluate(() => window.scrollTo(0, 0));

    const header = page.locator(".app-header");
    const more = page.getByRole("button", { name: "App buttons" });
    const search = header.getByRole("button", { name: "Search", exact: true });
    const textTop = () => page.locator(".app-main").evaluate((main) => main.getBoundingClientRect().top + scrollY);
    await expect(search).toBeVisible();
    const start = await textTop();

    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(search).toBeHidden();
    expect((await header.boundingBox())?.y).toBe(0);
    expect(await textTop()).toBe(start);

    // Scrolling back a little leaves it closed.
    await page.evaluate(() => window.scrollTo(0, 300));
    await expect(more).toHaveAttribute("aria-expanded", "false");

    await more.click();
    await expect(search).toBeVisible();
    expect(await textTop()).toBe(start);
    await header.locator(".app-title").click();
    await expect(search).toBeHidden();

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(search).toBeVisible();
});

test("a phone's header closes when Search opens", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 600, "wider screens keep the buttons beside the title");
    await openPlace(page, "3.2.2");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator(".app-header").getByRole("button", { name: "Search", exact: true }).click();
    await expect(page.locator(".page-search .searchbox-card")).toBeInViewport();
    await expect(page.getByRole("button", { name: "App buttons" })).toHaveAttribute("aria-expanded", "false");
});
