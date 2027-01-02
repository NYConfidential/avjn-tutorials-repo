import { expect, test } from "./fixtures";

for (const colorScheme of ["light", "dark"] as const) {
    test(`tutorials disclose independently in ${colorScheme} mode`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto("/?source=static");

        const panels = page.locator(".tutorial-selection");
        const headers = panels.locator("summary");
        const titles = ["C#", "Claude", "React TypeScript", "TypeScript", "ChatGPT"];
        await expect(headers).toHaveText(titles);
        await expect(panels.and(page.locator("[open]"))).toHaveCount(0);
        await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
        await expect(page.getByRole("link", { name: "Open C#", exact: true })).toBeHidden();

        await headers.first().focus();
        await page.keyboard.press("Enter");
        await expect(panels.first()).toHaveAttribute("open", "");
        await page.keyboard.press("Tab");
        await expect(page.getByRole("link", { name: "Open C#", exact: true })).toBeFocused();
        if (page.viewportSize()!.width <= 600) {
            await headers.nth(2).tap();
        } else {
            await headers.nth(2).click();
        }
        await expect(panels.and(page.locator("[open]"))).toHaveCount(2);
        await headers.first().focus();
        await page.keyboard.press("Space");
        await expect(panels.and(page.locator("[open]"))).toHaveCount(1);
        await expect(panels.nth(2)).toHaveAttribute("open", "");

        for (const header of await headers.all()) {
            if (!(await header.evaluate((node) => node.parentElement!.hasAttribute("open")))) await header.click();
        }
        expect(
            await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
        ).toBeLessThanOrEqual(0);
        await page.getByRole("link", { name: "Open React TypeScript", exact: true }).click();
        await expect(page).toHaveURL(/tutorial=react-v2$/);
        await expect(page.getByRole("heading", { level: 1 })).toContainText("React TypeScript");
    });
}

test("retired reader links show the catalog without reinterpreting the anchor or migrating a bookmark", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("csharp-tutorial:bookmark", "1.1.1.1.1"));
    for (const address of ["/?tutorial=csharp#/1.1.1", "/?tutorial=react#/1.1.1", "/#/1.1.1"]) {
        await page.goto(address);
        await expect(page.getByText("This link opens a retired edition", { exact: false })).toBeVisible();
        await expect(page.locator(".lesson-page")).toHaveCount(0);
        expect(new URL(page.url()).search + new URL(page.url()).hash).toBe(address.slice(1));
    }
    expect(await page.evaluate(() => localStorage.getItem("csharp-v2-tutorial:bookmark"))).toBeNull();
    await page.goto("/?tutorial=react-v2#/1.1.1");
    await expect(page.locator(".lesson-page")).toBeVisible();
});
