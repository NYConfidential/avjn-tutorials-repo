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

test("over a lesson it searches that page first, then everything", async ({ page }) => {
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

    const options = page.getByRole("button", { name: /^Options/ }).filter({ hasText: "This page" });
    await expect(options).toHaveAttribute("aria-expanded", "true");
    await box.fill("the");
    await expect(options).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("status").filter({ hasText: /^1 of \d+/ })).toBeVisible();
    await page.getByRole("button", { name: "Next match" }).click();
    await expect(page.getByRole("status").filter({ hasText: /^2 of \d+/ })).toBeVisible();

    await page.getByRole("button", { name: "Search everything" }).click();
    await expect(page.getByRole("searchbox", { name: "Search this tutorial" })).toHaveValue("the");
});
