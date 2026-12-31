import { expect, openPlace, test } from "./fixtures";
import type { Locator } from "@playwright/test";

const subsection = "4.2.2.1.2";
const topic = "4.2.2";

async function position(button: Locator) {
    return button.evaluate((node) => {
        const row = node.parentElement!;
        return [row.previousElementSibling!, row, row.nextElementSibling!].map((element) =>
            Math.round(element.getBoundingClientRect().top),
        );
    });
}

for (const installed of [false, true]) {
    test(`example jumps restore the lesson in the ${installed ? "installed app" : "browser"}`, async ({ page }) => {
        if (installed) {
            await page.addInitScript(() => {
                const match = window.matchMedia.bind(window);
                window.matchMedia = (query) =>
                    query === "(display-mode: standalone)" ? ({ matches: true } as MediaQueryList) : match(query);
            });
        }

        await openPlace(page, topic, "csharp-v2");
        const lesson = page.locator(`[id="${subsection}"]`);
        await expect(lesson.getByRole("button", { name: /Skip if you know this/ })).toHaveCount(0);

        for (const number of [1, 2]) {
            const anchor = `${subsection}-example-${number}`;
            const jump = lesson.locator(`[id="${anchor}-link"]`);
            const example = lesson.locator(`[id="${anchor}"]`);
            await expect(jump).toHaveAccessibleName(`Example ${number}`);
            await expect(jump).toHaveText(`Example ${number} ↓`);
            await jump.evaluate((node) => node.scrollIntoView({ block: "center" }));
            await expect(jump).toBeInViewport();
            const before = await position(jump);

            await jump.click();
            await expect(page).toHaveURL(new RegExp(`${anchor}$`));
            const heading = example.getByRole("button", { name: `Example ${number}`, exact: true });
            await expect(heading).toHaveAttribute("aria-expanded", "true");
            await expect(heading).toBeInViewport();

            if (number === 1) {
                await example.getByRole("button", { name: "Back to lesson", exact: true }).click();
            } else {
                await page.evaluate(() => window.history.back());
            }

            await expect(page).toHaveURL(/#\/4\.2\.2$/);
            await expect(jump).toBeFocused();
            await expect.poll(() => position(jump)).toEqual(before);
        }
    });
}
