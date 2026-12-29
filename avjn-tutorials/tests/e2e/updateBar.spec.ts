import { expect, openPlace, test } from "./fixtures";
import type { Page } from "@playwright/test";

/** Says a newer version is deployed, the way a page learns it when its tab is shown again. */
async function deploy(page: Page) {
    await page.route("**/version.json", (route) => route.fulfill({ json: { build: "newer" } }));
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(page.getByRole("button", { name: "Refresh" }).first()).toBeVisible();
}

/** The Refresh button is on top, and the window starts below the bar. */
async function expectBarAbove(page: Page, window: string) {
    const refresh = page.locator(`${window} .update-bar button, body .update-bar button`).last();
    await refresh.click({ trial: true });
    const bar = (await page.locator(".update-bar").last().boundingBox())!;
    const box = (await page.locator(window).boundingBox())!;

    expect(box.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
    expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
}

test("the update bar stays above the Options window", async ({ page }) => {
    await openPlace(page, "2.1.1");
    await page.getByRole("button", { name: "Options" }).first().click();
    await expect(page.getByRole("dialog", { name: "Options" })).toBeVisible();
    await deploy(page);
    await expectBarAbove(page, "dialog.options[open]");
});

test("the update bar stays above the Quiz window", async ({ page }) => {
    await openPlace(page, "2.1.1");
    await page.getByRole("button", { name: /^Quiz/ }).first().click();
    await expect(page.locator(".practice-panel")).toBeVisible();
    await deploy(page);
    await expectBarAbove(page, ".practice-panel");
});

test("a reset asks first", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    const options = page.getByRole("dialog", { name: "Options" });
    const smaller = options.getByRole("button", { name: "Smaller text size" });
    await smaller.click();
    const size = options.getByLabel("Text font size", { exact: true });
    await expect(size).toHaveValue("95");

    const question = page.getByRole("dialog", { name: "Reset to System Settings?" });
    await options.getByRole("button", { name: "Reset to System Settings" }).click();
    await question.getByRole("button", { name: "Cancel" }).click();
    await expect(size).toHaveValue("95");

    await options.getByRole("button", { name: "Reset to System Settings" }).click();
    await question.getByRole("button", { name: "Reset" }).click();
    await expect(size).toHaveValue("100");
});

test("Refresh opens the update history, which closes back to the page", async ({ page }) => {
    await openPlace(page, "2.1.1");
    await deploy(page);
    await page.getByRole("button", { name: "Refresh" }).first().click();

    const viewer = page.getByRole("dialog", { name: "Update history" });
    await viewer.locator(".dialog-footer").getByRole("button", { name: "Close" }).click();
    await expect(viewer).toBeHidden();
    await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("Close turns into Apply after a change, and back after Apply or Cancel", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Options" }).first().click();
    const options = page.getByRole("dialog", { name: "Options" });
    const footer = options.locator(".dialog-footer");
    const question = page.getByRole("dialog", { name: "Apply to the Whole App?" });
    const size = options.getByLabel("Text font size", { exact: true });

    await expect(footer.getByRole("button", { name: "Close" })).toBeVisible();
    await options.getByRole("button", { name: "Smaller text size" }).click();
    await expect(footer.getByRole("button", { name: "Cancel" })).toBeEnabled();

    // Cancel on the question only closes it; the change still waits.
    await footer.getByRole("button", { name: "Apply" }).click();
    await question.getByRole("button", { name: "Cancel" }).click();
    await expect(size).toHaveValue("95");
    await footer.getByRole("button", { name: "Apply" }).click();
    await question.getByRole("button", { name: "Apply" }).click();
    await expect(footer.getByRole("button", { name: "Close" })).toBeVisible();
    await expect(size).toHaveValue("95");

    // Cancel in the bottom bar takes the change back without asking, and the window stays open.
    await options.getByRole("button", { name: "Smaller text size" }).click();
    await footer.getByRole("button", { name: "Cancel" }).click();
    await expect(size).toHaveValue("95");

    await footer.getByRole("button", { name: "Close" }).click();
    await expect(options).toBeHidden();
});

test("Refresh keeps the changes that wait for Apply, with Options open where it was", async ({ page }) => {
    await openPlace(page, "2.1.1");
    const header = page.getByRole("button", { name: "Options" }).first();

    if (!(await header.isVisible())) {
        await page.getByRole("button", { name: "App buttons" }).click();
    }

    await header.click();
    const options = page.getByRole("dialog", { name: "Options" });
    await options.getByRole("tab", { name: "Code" }).click();
    await options.getByRole("tab", { name: "Application" }).click();
    await options.getByRole("button", { name: "Smaller text size" }).click();
    await deploy(page);
    // A phone's window covers the page, so it has a copy of the bar; elsewhere the page's own stays in reach.
    await page.getByRole("button", { name: "Refresh", exact: true }).last().click();

    const size = options.getByLabel("Text font size", { exact: true });
    await expect(size).toHaveValue("95");
    await expect(page.getByRole("dialog", { name: "Update history" })).toHaveCount(0);

    // Still only a preview: Cancel drops it.
    await options.getByRole("button", { name: "Cancel" }).click();
    await expect(size).toHaveValue("100");
});
