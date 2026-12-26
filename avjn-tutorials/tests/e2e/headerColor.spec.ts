import { expect, test } from "./fixtures";

test("A header color theme shows at once, can be applied and is kept", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    const options = page.getByRole("dialog", { name: "Options" });
    await options.getByRole("button", { name: "Header color" }).click();

    const picker = page.getByRole("dialog", { name: "Header color" });
    await picker.getByRole("button", { name: "Teal" }).click();
    const headBg = () => page.evaluate(() => document.documentElement.style.getPropertyValue("--head-bg"));
    expect(await headBg()).toContain("#0f8a83");

    await picker.getByRole("button", { name: "Close", exact: true }).last().click();
    await expect(picker).toBeHidden();
    await expect(options).toBeVisible();

    await options.getByRole("button", { name: "Apply" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "OK" }).click();
    await page.reload();
    expect(await headBg()).toContain("#0f8a83");
});
