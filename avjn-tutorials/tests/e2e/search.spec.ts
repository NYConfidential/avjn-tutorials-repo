/** The search card: its drop-downs, what they say is picked, and matches. */
import { expect, openMenu, openPlace, test } from "./fixtures.ts";

test("searches everywhere by default and lists what is picked", async ({ page }) => {
    await page.goto("/?tutorial=csharp");
    await openMenu(page);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page.getByRole("searchbox", { name: "Search this tutorial" })).toBeFocused();

    const places = page.getByRole("list", { name: "Selected: Look in" }).getByRole("listitem");
    await expect(places).toHaveCount(6);

    await page.getByRole("button", { name: "Look in: All" }).click();
    await page.getByRole("checkbox", { name: "Quizzes" }).uncheck();
    await expect(places).toHaveCount(5);

    await page.getByRole("button", { name: "Matching: Contains" }).click();
    await page.getByRole("radio", { name: "Starts with" }).check();
    await page.getByRole("checkbox", { name: "Case sensitive" }).check();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("list", { name: "Selected: Matching" }).getByRole("listitem")).toHaveText([
        "Starts with",
        "Exact phrase",
        "Case sensitive",
    ]);

    await page.getByRole("searchbox").fill("class");
    await expect(page.getByRole("status").filter({ hasText: /^1 of \d+/ })).toBeVisible();
});

test("over a lesson it searches that page first, then elsewhere", async ({ page }) => {
    await openPlace(page, "1.1.1");

    // On a phone the pick has hidden the menu; wider screens show the lesson beside it. A tablet's stacked menu, open
    // above the lesson, would be searched instead, so it is closed.
    const toggle = page.getByRole("button", { name: "Contents menu", exact: true });
    const width = page.viewportSize()?.width ?? 0;

    if (width <= 800 && (await page.locator("#app-sidebar").isVisible())) {
        await toggle.click();
    }

    await page.getByRole("button", { name: "Search", exact: true }).click();
    const box = page.getByRole("searchbox", { name: "Search this page" });
    await expect(box).toBeFocused();

    const options = page.locator(".searchbox-toggle");
    await expect(options).toHaveAttribute("aria-expanded", "true");

    // The header asks for two characters until it has them.
    const hint = page.getByText("Type 2 or more characters.");
    await box.fill("t");
    await expect(hint).toBeVisible();
    await box.fill("the");
    await expect(hint).toBeHidden();
    await expect(options).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("status").filter({ hasText: /^1 of \d+/ })).toBeVisible();
    // "On this page" goes to the first match; then it is "Next", and the way out stands on the left, where "Previous" will be.
    await page.getByRole("button", { name: /^On this page \(\d+\)/ }).click();
    await expect(page.getByRole("button", { name: /^Elsewhere \(\d+\)/ })).toBeVisible();
    await page.getByRole("button", { name: "Next ›" }).click();
    await expect(page.getByRole("status").filter({ hasText: /^2 of \d+/ })).toBeVisible();
    await page.getByRole("button", { name: "‹ Previous" }).click();

    await page.getByRole("button", { name: /^Elsewhere \(\d+\)/ }).click();
    await expect(page.getByRole("searchbox", { name: "Search this tutorial" })).toHaveValue("the");
});

test("a menu result opens its page at the first match, and coming back keeps the results", async ({ page }) => {
    await page.goto("/?tutorial=csharp");
    await openMenu(page);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await page.getByRole("searchbox").fill("runtime");

    const row = page.locator('[data-id="1.1.1.1.1"] > .tree-row');
    await expect(row.locator(".hit-count")).toHaveText(/^\+?\d+ match(es)?$/);
    await row.locator(".tree-title").click();

    const box = page.getByRole("searchbox", { name: "Search this page" });
    await expect(box).toHaveValue("runtime");
    await expect(page.getByRole("status").filter({ hasText: /^\d+ of \d+$/ })).toBeVisible();

    // A phone's menu is hidden by the pick; wider screens still show the results beside the page.
    await openMenu(page);
    await expect(row.locator(".hit-count")).toBeVisible();
});

test("unticking All leaves nothing to search, and says so until a place is ticked", async ({ page }) => {
    await page.goto("/?tutorial=csharp");
    await openMenu(page);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await page.getByRole("button", { name: "Look in: All" }).click();
    await page.getByRole("checkbox", { name: "All" }).uncheck();
    await expect(page.getByRole("checkbox", { name: "Titles" })).not.toBeChecked();
    await expect(page.getByRole("alert")).toContainText("not complete");

    await page.getByRole("checkbox", { name: "Titles" }).check();
    await expect(page.getByRole("alert")).toBeHidden();

    // Look in isn't kept: a fresh visit has everything ticked again.
    await page.reload();
    await openMenu(page);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page.getByRole("button", { name: "Look in: All" })).toBeVisible();
});

test("a tap on the header brings the search back to the top", async ({ page }) => {
    await page.goto("/?tutorial=csharp");
    await openMenu(page);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("button", { name: "Search: move to the top" }).click();
    await expect.poll(async () => (await page.locator(".searchbox-card").boundingBox())?.y ?? 99).toBeLessThan(90);
});

test("the search over a short page goes to the top of a phone's screen", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 800, "wider screens scroll the lesson pane, not the page");
    await openPlace(page, "1");

    const toggle = page.getByRole("button", { name: "Contents menu", exact: true });

    if (await page.locator("#app-sidebar").isVisible()) {
        await toggle.click();
    }

    await page.getByRole("button", { name: "Search", exact: true }).click();
    const card = page.locator(".page-search .searchbox-card");
    await expect.poll(async () => (await card.boundingBox())?.y ?? 99).toBeLessThan(12);
});
