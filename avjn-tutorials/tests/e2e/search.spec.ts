/** The search card: its drop-downs, what they say is picked, and matches. */
import { expect, openMenu, openPlace, test } from "./fixtures.ts";

test("searches everywhere by default and lists what is picked", async ({ page }) => {
    await openPlace(page, "1.1.1");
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
