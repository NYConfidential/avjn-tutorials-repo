import { expect, openMenu, openPlace, test } from "./fixtures";

test("renders the V3 operating lesson and keeps its edition separate", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("ChatGPT Advanced Tutorial V3", { exact: true })).toBeVisible();

    await openPlace(page, "1.1.1", "chatgpt-v3");
    const main = page.locator(".app-main .lesson-page");
    await expect(main.getByText("Choose the surface after the Chat and Work rollout", { exact: true })).toBeVisible();
    await expect(main.locator(".explanation strong").first()).toBeVisible();
    await expect(main.locator(".explanation ol").first().getByRole("listitem")).toHaveCount(3);
    const example = main.getByRole("figure", { name: /^Example 1\b/ }).first();
    await example.getByRole("button", { name: "Example 1", exact: true }).click();
    await expect(example.getByText("Compare explanation, artifact and code-review paths", { exact: true })).toBeVisible();

    const toggle = page.getByRole("button", { name: "Contents menu", exact: true });
    if ((page.viewportSize()?.width ?? 0) <= 800 && (await page.locator("#app-sidebar").isVisible())) {
        await toggle.click();
    }
    const search = page.getByRole("button", { name: "Search", exact: true });
    if (!(await search.isVisible())) {
        await page.getByRole("button", { name: "App buttons", exact: true }).click();
    }
    await search.click();
    await page.getByRole("searchbox", { name: "Search this page" }).fill("three-part preflight");
    await expect(page.getByRole("status").filter({ hasText: /^1 of / })).toBeVisible();

    await openPlace(page, "1.1.1", "chatgpt-v2");
    await expect(main.getByText("Model and host responsibilities", { exact: true }).first()).toBeVisible();
    await expect(main.getByText("Choose the surface after the Chat and Work rollout", { exact: true })).toHaveCount(0);
    await openMenu(page);
    await expect(page).toHaveURL(/tutorial=chatgpt-v2/);
});
