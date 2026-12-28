import { expect, test } from "./fixtures";

test("Options fills a narrow screen and keeps its tabs in view", async ({ page }) => {
    const { width, height } = page.viewportSize()!;
    test.skip(width > 800, "On a desktop Options is a window.");
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    const dialog = page.getByRole("dialog", { name: "Options" });

    expect(await dialog.boundingBox()).toEqual({ x: 0, y: 0, width, height });

    const tabs = dialog.getByRole("tab");
    const rows = new Set(await tabs.evaluateAll((all) => all.map((tab) => Math.round(tab.getBoundingClientRect().top))));
    expect(rows.size).toBe(1);

    const before = await tabs.first().boundingBox();
    await dialog.locator(".dialog-body").evaluate((body) => body.scrollTo({ top: 600 }));
    expect(await tabs.first().boundingBox()).toEqual(before);
});

test("The Menu example stays pinned above the sliders and follows them", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    const dialog = page.getByRole("dialog", { name: "Options" });
    await dialog.getByRole("tab", { name: "Menu" }).click();

    const slider = dialog.getByLabel("Row spacing");
    const preview = dialog.getByRole("group", { name: "Menu preview" });
    expect((await preview.boundingBox())!.y).toBeLessThan((await slider.boundingBox())!.y);

    const badge = preview.locator(".level-label").first();
    const size = (await badge.boundingBox())!.height;
    for (let i = 0; i < 6; i++) {
        await dialog.getByRole("button", { name: "Smaller module badge size" }).click();
    }
    expect((await badge.boundingBox())!.height).toBeLessThan(size);

    const badgeHeight = (await badge.boundingBox())!.height;
    const rows = () => preview.evaluate((box) => box.scrollHeight);
    const before = await rows();
    for (let i = 0; i < 5; i++) {
        await dialog.getByRole("button", { name: "More space between menu rows" }).click();
    }
    expect(await rows()).toBeGreaterThan(before);
    expect((await badge.boundingBox())!.height).toBe(badgeHeight);

    // Scrolled down to the sliders, the example is still just under the tabs.
    await dialog.locator(".dialog-body").evaluate((body) => body.scrollTo({ top: 250 }));
    const tabs = (await dialog.getByRole("tablist").boundingBox())!;
    expect(Math.abs((await preview.boundingBox())!.y - (tabs.y + tabs.height))).toBeLessThan(2);
});

test("The Menu example is resized by its bar, and the item sizes size its rows", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    const dialog = page.getByRole("dialog", { name: "Options" });
    await dialog.getByRole("tab", { name: "Menu" }).click();

    const preview = dialog.getByRole("group", { name: "Menu preview" });
    const handle = dialog.getByRole("separator", { name: "Resize menu preview" });
    const height = async () => (await preview.boundingBox())!.height;
    const before = await height();

    const grip = (await handle.boundingBox())!;
    await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
    await page.mouse.down();
    await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2 - 60);
    await page.mouse.up();
    expect(Math.abs((await height()) - (before - 60))).toBeLessThan(3);

    await page.reload();
    await page.getByRole("button", { name: "Options" }).first().click();
    await dialog.getByRole("tab", { name: "Menu" }).click();
    expect(Math.abs((await height()) - (before - 60))).toBeLessThan(3);

    const [module, lesson] = [preview.locator('.level-label[data-level="1"]'), preview.locator('.level-label[data-level="2"]')];
    const size = (badge: typeof module) => badge.first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    const title = preview.locator(".tree-title").first();
    const titleSize = await size(title);
    const sizes = [await size(module), await size(lesson)];
    for (let i = 0; i < 4; i++) {
        await dialog.getByRole("button", { name: "Larger module size" }).click();
    }
    // The title grows alone: no badge does.
    expect([await size(module), await size(lesson)]).toEqual(sizes);
    expect(await size(title)).toBeCloseTo(titleSize * 1.2, 1);

    // A level's badge size changes its own badge and nothing else.
    for (let i = 0; i < 4; i++) {
        await dialog.getByRole("button", { name: "Larger lesson badge size" }).click();
    }
    expect(await size(lesson)).toBeCloseTo(sizes[1] * 1.2, 1);
    expect(await size(module)).toBe(sizes[0]);
    expect(await size(title)).toBeCloseTo(titleSize * 1.2, 1);

    // "Same as default" covers the badge's slider too.
    const box = dialog.getByRole("group", { name: "Lesson", exact: true }).getByRole("checkbox");
    await expect(box).not.toBeChecked();
    await box.click();
    expect(await size(lesson)).toBe(sizes[1]);

    await dialog.getByRole("tab", { name: "Contents" }).click();
    await expect(dialog.getByRole("group", { name: "Headers" })).toBeVisible();
});

for (const name of ["Instructions", "Update history"]) {
    test(`${name} opens in its own window and leaves Options open`, async ({ page }) => {
        await page.goto("/");
        await page.getByRole("button", { name: "Options" }).first().click();
        const dialog = page.getByRole("dialog", { name: "Options" });
        await dialog.getByRole("button", { name }).click();

        const viewer = page.getByRole("dialog", { name });
        // Update history closes from its bottom button only.
        await expect(viewer.locator(".dialog-close")).toHaveCount(name === "Update history" ? 0 : 1);
        await viewer.locator(".dialog-footer").getByRole("button", { name: "Close" }).click();
        await expect(viewer).toBeHidden();
        await expect(dialog).toBeVisible();
    });
}

test("The Options window's own text grows with the Application font size", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    const dialog = page.getByRole("dialog", { name: "Options" });

    const texts = [
        dialog.getByRole("heading", { name: "Application", exact: true }),
        dialog.getByRole("tab", { name: "Menu" }),
        dialog.getByText("Application Options Help"),
        dialog.getByRole("button", { name: "Reset to defaults" }),
    ];

    const size = () => Promise.all(texts.map((text) => text.evaluate((e) => parseFloat(getComputedStyle(e).fontSize))));
    const before = await size();

    for (let i = 0; i < 10; i++) {
        await dialog.getByRole("button", { name: "Larger text size" }).click();
    }

    (await size()).forEach((now, i) => expect(now).toBeGreaterThan(before[i]));
    const body = dialog.locator(".dialog-body");
    expect(await body.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
});
