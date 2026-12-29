/** Every box that opens has the same top edge; a box that doesn't open has none. */
import { expect, openPlace, test } from "./fixtures.ts";

test("boxes that open have a marked top edge", async ({ page }) => {
    await openPlace(page, "3.2.2.1.2");
    const article = page.locator('article[id="3.2.2.1.2"]');

    for (const box of [article.locator(".code-toggle").first(), article.locator("details.sources > summary")]) {
        await expect(box).toHaveCSS("border-top-width", "2px");
    }

    await page.goto("/#/13.7.1");
    await page.getByRole("button", { name: "Type definitions" }).click();
    const type = page.locator(".topic-type").first();
    await expect(type.locator("> .code-panel")).toHaveCSS("border-top-width", "2px");
    await type.locator("figcaption button.code-label").click();
    await expect(type.locator("> .code-panel > figcaption")).toHaveCSS("border-top-width", "2px");
    await expect(type.getByRole("button", { name: "Description", exact: true })).toHaveCSS("border-top-width", "2px");
});
