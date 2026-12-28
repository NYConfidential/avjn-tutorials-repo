/** A badge beside text is centred on that text, however many lines it takes, on every screen size. */
import { readCurriculum } from "../outlines.ts";
import { expect, openMenu, openPlace, test } from "./fixtures.ts";
import type { Page } from "@playwright/test";

const [first] = readCurriculum("csharp").modules;

/** Every visible badge whose middle is more than 2px from the middle of the text it stands beside. */
function offCentre(page: Page) {
    return page.evaluate(() =>
        [...document.querySelectorAll(".level-label")].flatMap((badge) => {
            // In the menu the text is the row's name; a match count under the badge isn't beside it.
            let box = badge.closest(".tree-row")?.querySelector(".tree-title") ?? badge.parentElement;

            while (box && !box.textContent!.replace(badge.textContent!, "").trim()) {
                box = box.parentElement;
            }

            if (!box || badge.getClientRects().length === 0) {
                return [];
            }

            const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
            const lines: DOMRect[] = [];

            for (let text = walker.nextNode(); text; text = walker.nextNode()) {
                if (text.textContent!.trim() && !text.parentElement!.closest(".level-label")) {
                    const range = document.createRange();
                    range.selectNodeContents(text);
                    lines.push(...[...range.getClientRects()].filter((rect) => rect.width > 1));
                }
            }

            const top = Math.min(...lines.map((line) => line.top));
            const bottom = Math.max(...lines.map((line) => line.bottom));
            const own = badge.getBoundingClientRect();
            const off = (own.top + own.bottom) / 2 - (top + bottom) / 2;

            // Badges above or below the text, such as a row of their own, aren't beside it.
            return lines.length > 0 && own.bottom > top && own.top < bottom && Math.abs(off) > 2
                ? [`${box.textContent!.slice(0, 40)}: ${off.toFixed(1)}px`]
                : [];
        }),
    );
}

const places = [
    { name: "a module's page", id: first.id },
    { name: "a lesson's page", id: first.lessons[0].id },
    { name: "a topic's page", id: first.lessons[0].topics[0].id },
    { name: "a module's quizzes", id: `${first.id}.quizzes` },
    { name: "a module's interview questions", id: `${first.id}.interview` },
];

for (const place of places) {
    test(`badges are centred on their text: ${place.name}`, async ({ page }) => {
        await page.goto(`/?tutorial=csharp#/${place.id}`);
        await expect(page.locator(".app-main .level-label").first()).toBeVisible();
        await expect.poll(() => offCentre(page)).toEqual([]);
    });
}

test("badges are centred on their text: the contents menu, all open", async ({ page }) => {
    await openPlace(page, first.id);
    await openMenu(page);
    await page.locator(".tree-actions-top .tree-action").first().click();
    await expect(page.locator(".app-sidebar .tree-subsection").first()).toBeVisible();
    await expect.poll(() => offCentre(page)).toEqual([]);
});

test("badges are centred on their text: the contents menu during a search", async ({ page }) => {
    // Without a place in the address, the header's Search is the menu's on wide screens too.
    await page.goto("/?tutorial=csharp");
    await openMenu(page);
    await page.locator(".tree-actions-top .tree-action").first().click();
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await page.getByRole("searchbox").fill("the");
    await expect(page.locator(".app-sidebar .tree-subsection .hit-count").first()).toBeVisible();
    await expect.poll(() => offCentre(page)).toEqual([]);

    // The arrow is level with the badge too, and the count stays under it.
    const wrong = await page.locator(".app-sidebar .tree-row:has(.hit-count)").evaluateAll((rows) =>
        rows.flatMap((row) => {
            const box = (part: string) => row.querySelector(part)!.getBoundingClientRect();
            const badge = box(".level-label");
            const arrow = box(".tree-toggle");
            const off = (arrow.top + arrow.bottom - badge.top - badge.bottom) / 2;

            return Math.abs(off) > 2 || box(".hit-count").top < badge.bottom ? [row.textContent] : [];
        }),
    );

    expect(wrong).toEqual([]);
});
