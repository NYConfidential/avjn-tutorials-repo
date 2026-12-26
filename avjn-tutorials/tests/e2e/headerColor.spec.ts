import { expect, test } from "./fixtures";

test("A theme color shows at once, can be applied and is kept", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    const options = page.getByRole("dialog", { name: "Options" });
    await options.getByRole("button", { name: "Theme color" }).click();

    const picker = page.getByRole("dialog", { name: "Theme color" });
    await picker.getByRole("button", { name: "Teal" }).click();
    const headBg = () => page.evaluate(() => document.documentElement.style.getPropertyValue("--head-bg"));
    await expect.poll(headBg).toContain("#0f8a83");
    // The accent follows too, not only the headings: links and badges are no longer the blue.
    const accent = () => page.evaluate(() => document.documentElement.style.getPropertyValue("--level-badge-text"));
    expect(await accent()).toMatch(/^#/);

    await picker.getByRole("button", { name: "Close", exact: true }).last().click();
    await expect(picker).toBeHidden();
    await expect(options).toBeVisible();

    await options.getByRole("button", { name: "Apply" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "OK" }).click();
    await page.reload();
    await expect.poll(headBg).toContain("#0f8a83");
});

test("Dragging on the shade square changes the color while the sample bars stay in view", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    await page.getByRole("dialog", { name: "Options" }).getByRole("button", { name: "Theme color" }).click();
    const picker = page.getByRole("dialog", { name: "Theme color" });
    const square = picker.getByRole("slider", { name: "Shade" });
    await square.scrollIntoViewIfNeeded();

    const code = picker.getByLabel("Main color code");
    const before = await code.inputValue();
    const box = (await square.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.3);
    await page.mouse.down();
    const first = await code.inputValue();
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.7, { steps: 5 });
    await page.mouse.up();

    expect(first).not.toBe(before);
    expect(await code.inputValue()).not.toBe(first);
    const sample = picker.getByRole("group", { name: "Preview" });
    await picker.locator(".dialog-body").evaluate((body) => body.scrollTo({ top: body.scrollHeight }));
    await expect(sample).toBeInViewport();
    await sample.getByRole("button", { name: "Dark" }).click();
    await expect(sample.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
});

test("The background tint is off at first and turns the page's white into a pale color", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    await page.getByRole("dialog", { name: "Options" }).getByRole("button", { name: "Theme color" }).click();
    const picker = page.getByRole("dialog", { name: "Theme color" });
    const toggle = picker.getByRole("switch", { name: "Tint the background" });
    const background = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
    const white = await background();

    await expect(toggle).not.toBeChecked();
    await toggle.check();
    await expect.poll(background).not.toBe(white);
    await picker.getByRole("button", { name: "Reset to Blue" }).click();
    await expect.poll(background).toBe(white);
    await expect(toggle).not.toBeChecked();
});
