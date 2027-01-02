/** Every badge on a page that stands for one level follows that level's badge size, so that none is missed. */
import { readCurriculum } from "../outlines.ts";
import { expect, test } from "./fixtures.ts";
import type { Page } from "@playwright/test";

const [first] = readCurriculum("csharp-v2").modules;
const [lesson] = first.lessons;

const levels = ["module", "lesson", "topic", "section", "subsection", "block"];

/** The height of every level's badge in the page, by the badge's text. The Quiz and Interview buttons have no level. */
function heights(page: Page) {
    return page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>(".app-main .level-label:not(.practice-open)")]
            .filter((badge) => badge.getClientRects().length > 0)
            .map((badge) => ({ text: badge.textContent, height: Math.round(badge.getBoundingClientRect().height) })),
    );
}

const places = [
    { name: "a module's page", id: first.id },
    { name: "a lesson's page", id: lesson.id },
    { name: "a topic's page", id: lesson.topics[0].id },
];

for (const place of places) {
    test(`every badge follows its level's size: ${place.name}`, async ({ page }) => {
        const badges = page.locator(".app-main .level-label");
        await page.goto(`/?tutorial=csharp-v2#/${place.id}`);
        await expect(badges.first()).toBeVisible();
        const before = await heights(page);

        const sizes = Object.fromEntries(levels.map((level) => [level, 150]));
        await page.evaluate(
            (saved) => localStorage.setItem("csharp-tutorial:font-settings:v4", saved),
            JSON.stringify({ headerBadgeSizes: sizes, differences: true }),
        );
        await page.reload();

        await expect
            .poll(() => heights(page))
            .toEqual(before.map(({ text, height }) => ({ text, height: Math.round(height * 1.5) })));
    });
}
