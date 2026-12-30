import { expect, openMenu, openPlace, test } from "./fixtures";

const desktop = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };

test.use({ hasTouch: true });

for (const { edition, topic } of [
    { edition: "chatgpt-v3", topic: "1.1.1" },
    { edition: "chatgpt-v3", topic: "4.1.1" },
]) {
    test(`${edition} topic ${topic} keeps the assessment usable across the phone breakpoint`, async ({ page }) => {
        await page.setViewportSize(desktop);
        await openPlace(page, topic, edition);
        await openMenu(page);
        const toggle = page.getByRole("button", { name: "Contents menu", exact: true });
        const opener = page.getByRole("button", { name: /^Interview on T1\b/ });
        const dialog = page.getByRole("dialog", { name: /^Interview:/ });
        const question = dialog.locator(".interview-card").first();
        const close = dialog.getByLabel("Close", { exact: true });
        const scrollLock = page.locator("html[data-scroll-locked]");

        await opener.click();
        await expect(dialog).toBeVisible();
        await expect(scrollLock).toBeAttached();
        await expect(page).toHaveURL(new RegExp(`#/${topic.replaceAll(".", "\\.")}\\.interview$`));

        await page.setViewportSize(phone);
        await expect(toggle).toHaveAttribute("aria-expanded", "true");
        await expect(dialog).toBeVisible();
        await expect(scrollLock).toBeAttached();
        await expect(close).toBeFocused();
        await question.getByRole("button", { name: "Show answer", exact: true }).first().tap();
        const rating = question.getByRole("button", { name: "I knew it", exact: true });
        await rating.tap();
        await expect(rating).toHaveAttribute("aria-pressed", "true");
        await expect(rating).toBeFocused();

        await page.setViewportSize(desktop);
        await expect(dialog).toBeVisible();
        await expect(rating).toBeFocused();
        await expect(rating).toHaveAttribute("aria-pressed", "true");
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
        await expect(scrollLock).toHaveCount(0);
        await expect(opener).toBeFocused();

        // The contents menu can be open underneath the assessment when the viewport changes.
        await openMenu(page);
        await opener.click();
        await page.setViewportSize(phone);
        await expect(dialog).toBeVisible();
        await expect(rating).toHaveAttribute("aria-pressed", "true");
        await close.tap();
        await expect(dialog).toBeHidden();
        await expect(scrollLock).toHaveCount(0);
        await expect(toggle).toHaveAttribute("aria-expanded", "false");
        await expect(opener).toBeFocused();
        await expect(page).toHaveURL(new RegExp(`#/${topic.replaceAll(".", "\\.")}$`));
        await opener.tap();
        await expect(dialog).toBeVisible();
        await expect(rating).toHaveAttribute("aria-pressed", "true");
        await close.tap();
        await expect(dialog).toBeHidden();
        await expect(scrollLock).toHaveCount(0);
        await page.reload();
        await opener.tap();
        await expect(question).toHaveClass(/rated-known/);
    });
}
