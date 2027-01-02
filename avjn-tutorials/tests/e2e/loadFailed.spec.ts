import { expect, test } from "./fixtures";

// A part whose file doesn't arrive must not blank the app.
test("a missing extra leaves the rest of the app working", async ({ page }) => {
    await page.route(/(Splitter|SelectionSearch)[^/]*\.js$/, (route) => route.abort());
    await page.goto("/?tutorial=csharp-v2#/2.1.1");
    await expect(page.locator(".lesson-page h2")).toBeVisible();
    await expect(page.locator(".app-header")).toBeVisible();
});

test("a missing window says so", async ({ page }) => {
    await page.route(/OptionsDialog[^/]*\.js$/, (route) => route.abort());
    await page.goto("/?tutorial=csharp-v2#/2.1.1");
    // The first failure reloads the page once, for a new deploy (main.tsx). Still missing after that, the app says so.
    const reloaded = page.waitForEvent("load");
    await page.getByRole("button", { name: "Options" }).click();
    await reloaded;
    await page.getByRole("button", { name: "Options" }).click();
    await expect(page.getByRole("alert")).toContainText("couldn’t be shown");
    await expect(page.locator(".lesson-page h2")).toBeVisible();
});
