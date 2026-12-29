import { expect, test } from "./fixtures";
import type { Page } from "@playwright/test";

/** Reset to White, and yes to its question. */
async function resetToWhite(page: Page) {
    await page.getByRole("dialog", { name: "Theme Builder" }).getByRole("button", { name: "Reset to White" }).click();
    await page.getByRole("dialog", { name: "Reset to White?" }).getByRole("button", { name: "Reset" }).click();
}

test("A theme color shows at once, can be applied and is kept", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    const options = page.getByRole("dialog", { name: "Options" });
    await options.getByRole("button", { name: "Theme Builder" }).click();

    const picker = page.getByRole("dialog", { name: "Theme Builder" });
    await picker.getByRole("button", { name: "Gradient" }).click();
    await picker.locator("summary", { hasText: "Themes of 2 Colors" }).click();
    await picker.getByRole("button", { name: "Lagoon", exact: true }).click();
    const headBg = () => page.evaluate(() => document.documentElement.style.getPropertyValue("--head-bg"));
    await expect.poll(headBg).toContain("#0f8a83");
    // The button that opened the window is painted like the headings.
    await expect(options.locator(".head-color-button")).toHaveCSS("background-image", /linear-gradient/);
    // The accent follows too, not only the headings: links and badges are no longer the blue.
    const accent = () => page.evaluate(() => document.documentElement.style.getPropertyValue("--level-badge-text"));
    expect(await accent()).toMatch(/^#/);

    // Apply keeps the colors and leaves the window open.
    await picker.getByRole("button", { name: "Apply" }).click();
    await expect(picker).toBeVisible();

    // Cancel goes back to the colors last applied, and so does the ×.
    await resetToWhite(page);
    await expect.poll(headBg).not.toContain("#0f8a83");
    await picker.getByRole("button", { name: "Cancel" }).click();
    await expect.poll(headBg).toContain("#0f8a83");
    await resetToWhite(page);
    await picker.getByRole("button", { name: "Close", exact: true }).last().click();
    await expect(picker).toBeHidden();
    await expect(options).toBeVisible();
    await expect.poll(headBg).toContain("#0f8a83");

    await page.reload();
    await expect.poll(headBg).toContain("#0f8a83");
});

test("Dragging on the shade square changes the color while the sample bars stay in view", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    await page.getByRole("dialog", { name: "Options" }).getByRole("button", { name: "Theme Builder" }).click();
    const picker = page.getByRole("dialog", { name: "Theme Builder" });
    // White opens as a gradient; one color is asked for here.
    await picker.getByRole("button", { name: "Solid" }).click();
    await picker.locator(".head-tune > summary").click();
    const square = picker.getByRole("slider", { name: "Shade" });
    await square.scrollIntoViewIfNeeded();

    const code = picker.getByRole("textbox", { name: "Hex" });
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
    // The choices are in a box that closes, and its title says what is chosen.
    await picker.locator(".head-choices > summary").click();
    await expect(picker.getByRole("button", { name: "Gradient" })).toBeHidden();
    await expect(picker.locator(".head-choices > summary")).toHaveText("Light \u00b7 Headers \u00b7 Solid");
});

test("The background has a color of its own, which leaves the headings alone", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    await page.getByRole("dialog", { name: "Options" }).getByRole("button", { name: "Theme Builder" }).click();
    const picker = page.getByRole("dialog", { name: "Theme Builder" });
    const tune = () => picker.locator(".head-tune > summary").click();

    const painted = () =>
        page.evaluate(() => {
            const root = document.documentElement;
            return [getComputedStyle(root).backgroundColor, root.dataset.theme, root.style.getPropertyValue("--head-bg")];
        });

    const [white] = await painted();

    const solid = async (color: string) => {
        const hex = picker.getByRole("textbox", { name: "Hex" });
        if (!(await hex.isVisible())) {
            await tune();
        }

        await hex.fill(color);
        await hex.press("Enter");
    };

    await picker.getByRole("button", { name: "Background", exact: true }).click();
    await picker.getByRole("button", { name: "Solid" }).click();
    await solid("#e2f6ea");
    await expect.poll(painted).toEqual(["rgb(226, 246, 234)", "light", ""]);
    await picker.getByRole("button", { name: "Gradient" }).click();
    // The themes come back with the gradient. Opening their list closes Fine Tune.
    await picker.locator("summary", { hasText: "Themes of 2 Colors" }).click();
    await picker.getByRole("button", { name: "Sea", exact: true }).click();
    await picker.getByRole("button", { name: "Vertical" }).click();
    await expect(picker.locator(".head-choices > summary")).toContainText("Gradient \u00b7 Vertical");
    await expect
        .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundImage))
        .toContain("linear-gradient(rgb");
    await expect
        .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundImage))
        .toContain("gradient");
    await picker.getByRole("button", { name: "Solid" }).click();
    await solid("#e2f6ea");
    // The dark theme is set up on its own, and leaves the light page as it is.
    await picker.getByRole("button", { name: "Dark", exact: true }).click();
    await picker.getByRole("button", { name: "Solid" }).click();
    await solid("#0f1b30");
    await expect.poll(painted).toEqual(["rgb(226, 246, 234)", "light", ""]);
    await page.emulateMedia({ colorScheme: "dark" });
    await expect.poll(painted).toEqual(["rgb(15, 27, 48)", "dark", ""]);
    await page.emulateMedia({ colorScheme: "light" });
    await expect.poll(painted).toEqual(["rgb(226, 246, 234)", "light", ""]);
    await picker.getByRole("button", { name: "Light", exact: true }).click();
    await resetToWhite(page);
    await expect.poll(painted).toEqual([white, "light", ""]);
});

test("A finger slides every color control at once, and a swipe up still scrolls", async ({ page }) => {
    test.skip(page.viewportSize()!.width > 800, "A desktop has no touch screen.");
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    await page.getByRole("dialog", { name: "Options" }).getByRole("button", { name: "Theme Builder" }).click();
    const picker = page.getByRole("dialog", { name: "Theme Builder" });
    await picker.locator(".head-tune > summary").click();
    const body = picker.locator(".dialog-body");
    const code = picker.getByRole("textbox", { name: "Hex" });
    const touch = await page.context().newCDPSession(page);

    const finger = (type: string, x = 0, y = 0) =>
        touch.send("Input.dispatchTouchEvent", {
            type: type as "touchStart",
            touchPoints: type === "touchEnd" ? [] : [{ x, y }],
        });

    for (const control of [
        picker.getByRole("slider", { name: "Shade" }),
        picker.getByRole("slider", { name: "Hue" }),
        picker.getByLabel("Strength"),
    ]) {
        await control.evaluate((element) => element.scrollIntoView({ block: "center" }));
        const box = (await control.boundingBox())!;
        const [x, y] = [box.x + box.width * 0.25, box.y + box.height / 2];
        const state = () => Promise.all([code.inputValue(), picker.getByLabel("Strength").inputValue()]);
        const before = await state();
        const still = await body.evaluate((element) => element.scrollTop);

        // Dragged at once, with no hold: the control follows and the window stays.
        await finger("touchStart", x, y);
        for (let step = 1; step <= 5; step++) {
            await finger("touchMove", x + step * 20, y);
            await page.waitForTimeout(16);
        }
        await finger("touchEnd");
        await expect.poll(state).not.toEqual(before);
        expect(await body.evaluate((element) => element.scrollTop)).toBe(still);
    }

    // A swipe that starts on a slider scrolls the window.
    const slider = picker.getByLabel("Strength");
    await slider.evaluate((element) => element.scrollIntoView({ block: "center" }));
    const box = (await slider.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const [top, end] = await body.evaluate((element) => [element.scrollTop, element.scrollHeight - element.clientHeight]);
    const way = top < end ? -1 : 1;
    await finger("touchStart", x, y);
    for (let step = 1; step <= 10; step++) {
        await finger("touchMove", x, y + way * step * 14);
        await page.waitForTimeout(16);
    }
    await finger("touchEnd");
    // On a tall tablet everything fits, and there is nothing to scroll.
    if (end > 0) {
        await expect.poll(() => body.evaluate((element) => element.scrollTop)).not.toBe(top);
    }
});

test("A swatch sets only the picked gradient color, under a Swatches title that stays in view", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    await page.getByRole("dialog", { name: "Options" }).getByRole("button", { name: "Theme Builder" }).click();
    const picker = page.getByRole("dialog", { name: "Theme Builder" });
    const tune = () => picker.locator(".head-tune > summary").click();
    await picker.getByRole("button", { name: "Gradient" }).click();
    await picker.getByRole("button", { name: "Add a color" }).click();
    const gradients = picker.locator(".head-gradients .head-group .head-themes button");
    await expect(gradients).toHaveCount(40);
    await expect(gradients.first()).toHaveAttribute("aria-label", /^#\w+ to #\w+ to #\w+$/);
    await expect(picker.locator(".head-solids .head-colors button")).toHaveCount(86);

    const hex = picker.getByRole("textbox", { name: "Hex" });
    // Each group of solid colors has a box of its own, inside the one that opens in place of the gradients.
    await picker.locator(".head-change > summary").click();
    const picked: string[] = [];
    for (const [number, group] of [
        [1, "Grays"],
        [2, "Greens"],
        [3, "Blues"],
    ] as const) {
        await picker.getByRole("button", { name: `Color ${number}` }).click();
        const title = picker.locator(".head-solids .head-group > summary", { hasText: group });
        await title.click();
        // One group at a time.
        await expect(picker.locator(".head-solids .head-group[open]")).toHaveCount(1);
        const swatch = picker.getByRole("group", { name: group }).getByRole("button").nth(3);
        picked.push((await swatch.getAttribute("aria-label"))!);
        await swatch.click();
    }

    await expect(picker.locator(".head-solids .head-colors button")).toHaveCount(86);
    // Fine Tune closes the colors, and every group inside them.
    await tune();
    await expect(picker.locator(".head-solids details[open]")).toHaveCount(0);
    // The gradients open with every group closed, then one at a time.
    const list = picker.locator(".head-gradients > summary", { hasText: "Gradients of" });
    const shown = picker.locator(".head-gradients .head-group .head-themes button:visible");
    await list.click();
    await expect(shown).toHaveCount(0);
    await expect(picker.locator(".head-tune[open]")).toHaveCount(0);
    await picker.locator(".head-gradients .head-group > summary", { hasText: "Blues" }).click();
    await expect(shown.first()).toBeVisible();
    await list.click();
    await expect(shown).toHaveCount(0);
    await list.click();
    await expect(picker.locator(".head-gradients .head-group[open]")).toHaveCount(0);

    // Reverse mirrors the gradient in use and the ready-made ones.
    const first = await gradients.first().getAttribute("aria-label");
    await picker.getByRole("button", { name: "Reverse" }).click();
    await expect(gradients.first()).toHaveAttribute("aria-label", first!.split(" to ").reverse().join(" to "));
    await tune();
    await picker.getByRole("button", { name: "Color 1" }).click();
    await expect(hex).toHaveValue(picked[2]);
    await picker.getByRole("button", { name: "Reverse" }).click();

    // Each color keeps its own value.
    for (const [i, color] of picked.entries()) {
        await picker.getByRole("button", { name: `Color ${i + 1}` }).click();
        await expect(hex).toHaveValue(color);
    }

    await picker.locator(".dialog-body").evaluate((body) => body.scrollTo({ top: body.scrollHeight }));
    await expect(picker.getByRole("button", { name: "Color 1" })).toBeInViewport();
    // Right under the sample, neither over it nor apart from it.
    const sample = (await picker.getByRole("group", { name: "Preview" }).boundingBox())!;
    const bar = (await picker.locator(".head-swatches-title").boundingBox())!;
    expect(Math.abs(bar.y - (sample.y + sample.height))).toBeLessThan(2);
});

test("A theme of three colors keeps all three color buttons", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    await page.getByRole("dialog", { name: "Options" }).getByRole("button", { name: "Theme Builder" }).click();
    const picker = page.getByRole("dialog", { name: "Theme Builder" });
    await picker.locator("summary", { hasText: "Themes of 3 Colors" }).click();
    await picker.getByRole("button", { name: "Rainbow" }).click();
    await expect(picker.getByRole("button", { name: "Color 3" })).toBeVisible();
    await expect(picker.getByRole("button", { name: "Rainbow" })).toHaveAttribute("aria-pressed", "true");
    // One of two colors sets two.
    await picker.locator("summary", { hasText: "Themes of 2 Colors" }).click();
    await picker.getByRole("button", { name: "Coral", exact: true }).click();
    await expect(picker.getByRole("button", { name: "Color 3" })).toBeHidden();
});

test("A box opened near the bottom moves up to show what is inside", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    await page.getByRole("dialog", { name: "Options" }).getByRole("button", { name: "Theme Builder" }).click();
    const picker = page.getByRole("dialog", { name: "Theme Builder" });
    const title = picker.locator("summary", { hasText: "Themes of 3 Colors" });
    await title.evaluate((element) => element.scrollIntoView({ block: "end" }));
    await title.click();
    await expect(picker.getByRole("group", { name: "Themes of 3 Colors" }).getByRole("button").first()).toBeInViewport();
    // And closing it again leaves its title where it is.
    const before = (await title.boundingBox())!.y;
    await title.click();
    await expect(picker.getByRole("group", { name: "Themes of 3 Colors" })).toBeHidden();
    expect(Math.abs((await title.boundingBox())!.y - before)).toBeLessThan(2);
});

test("One open box title at a time is held under the color buttons", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    await page.getByRole("dialog", { name: "Options" }).getByRole("button", { name: "Theme Builder" }).click();
    const picker = page.getByRole("dialog", { name: "Theme Builder" });
    await picker.getByRole("button", { name: "Gradient" }).click();
    const list = picker.locator("summary", { hasText: "Gradients of 2 Colors" });
    // None of the gradients is the one in use, so the list's first group is open.
    const group = picker.locator("summary", { hasText: "Blues" }).first();
    const shown = picker.getByRole("group", { name: "Blues gradients" });
    const held = picker.locator(".head-swatches-title");

    const under = async (title: typeof list, above: typeof list) => {
        const [a, b] = [(await above.boundingBox())!, (await title.boundingBox())!];

        return b.y - (a.y + a.height);
    };

    // At rest, no title lies over the first swatches.
    expect(await under(shown.getByRole("button").first(), group)).toBeGreaterThan(-1);

    // Scrolled into the open group, its title alone stays, and the list's has scrolled away.
    await shown.evaluate((swatches) => {
        const view = swatches.closest(".dialog-body")!;

        view.scrollBy({ top: swatches.getBoundingClientRect().top - view.getBoundingClientRect().top - 150 });
    });
    await expect.poll(async () => Math.abs(await under(group, held))).toBeLessThan(2);
    expect(await under(list, held)).toBeLessThan(-20);

    // Closed by its held title, it stays in view, and the list's title is held above it, not over it.
    await group.click();
    await expect(shown).toBeHidden();
    await expect(group).toBeInViewport();
    await expect.poll(() => under(group, list)).toBeGreaterThan(-1);
});
