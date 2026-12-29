/** On a phone the header is one bar that stays at the top: its buttons show at the top of a page, and close on scrolling down. */
import { expect, openPlace, test } from "./fixtures.ts";

test("a phone's header opens at the top of the page and closes on scrolling down", async ({ page }) => {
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

    // It stays closed on the way back, until the very top opens it again.
    await page.evaluate(() => window.scrollTo(0, 100));
    await page.waitForTimeout(200);
    await expect(search).toBeHidden();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(search).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 400));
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

test("a tap anywhere on a phone's bar but the menu button opens and closes the header", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 600, "wider screens keep the buttons beside the title");
    await openPlace(page, "3.2.2");
    const header = page.locator(".app-header");
    const search = header.getByRole("button", { name: "Search", exact: true });
    const width = page.viewportSize()!.width;
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(search).toBeHidden();

    // The empty space at the right edge, and just past the menu's area on the left.
    for (const x of [width - 2, 55]) {
        await page.touchscreen.tap(x, 3);
        await expect(search).toBeVisible();
        await page.touchscreen.tap(x, 3);
        await expect(search).toBeHidden();
    }

    // The space beside the buttons does nothing.
    await page.touchscreen.tap(width - 2, 3);
    await expect(search).toBeVisible();
    // Where the four buttons fill their row, as on narrow phones or with a wide font, there is no such space. A tap
    // within a finger of a button is the button's.
    const first = (await header.getByRole("link", { name: "Home" }).boundingBox())!;

    if (first.x > 32) {
        await page.touchscreen.tap(2, 70);
        await page.touchscreen.tap(width - 2, 70);
        await expect(search).toBeVisible();
    }
    await page.touchscreen.tap(width - 2, 3);

    // Well to the right of its icon, the menu button still has the tap.
    await expect(page.locator("#app-sidebar")).toBeHidden();
    await page.touchscreen.tap(50, 14);
    await expect(page.locator("#app-sidebar")).toBeVisible();
});

test("a phone's closed bar has a title no smaller than the subsections'", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 600, "wider screens keep the buttons beside the title");

    for (const tutorial of ["csharp", "react"]) {
        await openPlace(page, "1.1.1", tutorial);
        await page.evaluate(() => window.scrollTo(0, 600));
        await expect(page.getByRole("button", { name: "App buttons" })).toHaveAttribute("aria-expanded", "false");

        // As shipped, and with subsection titles made bigger in Options.
        for (const scale of ["1", "1.4"]) {
            await page.evaluate((value) => document.documentElement.style.setProperty("--head-5", value), scale);

            const size = (selector: string) =>
                page
                    .locator(selector)
                    .first()
                    .evaluate((element) => parseFloat(getComputedStyle(element).fontSize));

            expect(await size(".app-header h1")).toBeGreaterThanOrEqual(await size(".subsection > header h4"));

            // The bar holds the whole title.
            const header = (await page.locator(".app-header").boundingBox())!;
            const title = (await page.locator(".app-header h1").boundingBox())!;
            expect(title.height).toBeLessThanOrEqual(header.height);

            // As shipped it also fits between the two buttons.
            if (scale === "1") {
                const spill = await page.locator(".app-title").evaluate((e) => e.scrollWidth - e.clientWidth);
                expect(spill).toBeLessThanOrEqual(0);
            }
        }
    }
});
