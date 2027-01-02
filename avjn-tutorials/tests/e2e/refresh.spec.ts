import { expect, openMenu, openPlace, test } from "./fixtures";
import type { Page } from "@playwright/test";

/** Makes the page believe it runs as the installed app. */
async function asInstalled(page: Page) {
    await page.addInitScript(() => {
        const real = window.matchMedia.bind(window);
        window.matchMedia = (query) =>
            query === "(display-mode: standalone)" ? ({ matches: true } as MediaQueryList) : real(query);
    });
}

/** How far down the page, the lesson pane and the menu are scrolled. */
const scrolled = (page: Page) =>
    page.evaluate(() =>
        [window.scrollY, ...[".app-main", ".app-sidebar"].map((s) => document.querySelector(s)!.scrollTop)].map(Math.round),
    );

const scrollDown = (page: Page) =>
    page.evaluate(() => {
        window.scrollTo(0, 600);
        document.querySelector(".app-main")!.scrollTop = 600;
    });

async function reload(page: Page) {
    await page.reload();
    await expect(page.locator(".app-body:not(.loading)")).toBeVisible();
    // Long enough for anything that would scroll after the page shows.
    await page.waitForTimeout(700);
}

const menuOpenItems = (page: Page) => page.locator("#app-sidebar [role=treeitem][aria-expanded=true]");

for (const installed of [false, true]) {
    const where = installed ? "installed app" : "browser tab";

    test(`${where}: a refresh stays on the page, at its top, and Back still works`, async ({ page }) => {
        if (installed) {
            await asInstalled(page);
        }

        await page.goto("/?tutorial=csharp-v2");
        await openMenu(page);
        await page.locator('[role=treeitem][data-id="2"] > .tree-row .tree-title').click();
        await page.locator(".app-main .topic-open").first().click();
        await page.locator(".app-main .topic-open").first().click();
        await expect(page).toHaveURL(/#\/2\.1\.1$/);
        const menuWasHidden = !(await page.locator("#app-sidebar").isVisible());

        await scrollDown(page);
        await page.waitForTimeout(400);
        await reload(page);

        await expect(page).toHaveURL(/#\/2\.1\.1$/);
        await expect(page.locator(".app-main .lesson-page")).toBeVisible();
        expect(await scrolled(page)).toEqual([0, 0, 0]);
        expect(await page.locator("#app-sidebar").isVisible()).toBe(!menuWasHidden);

        await page.evaluate(() => window.history.back());
        await expect(page).toHaveURL(/#\/2\.1$/);
        await page.evaluate(() => window.history.back());
        await expect(page).toHaveURL(/#\/2$/);
    });

    test(`${where}: a refresh closes an open panel, and Back then leaves the page`, async ({ page }) => {
        if (installed) {
            await asInstalled(page);
        }

        await openPlace(page, "2.1");
        await page.locator(".app-main .topic-open").first().click();
        const panel = page.locator(".app-main .practice-open").first();
        await panel.waitFor();
        await panel.click();
        await expect(page).toHaveURL(/#\/2\.1\.1\.(quizzes|interview)/);

        await reload(page);

        await expect(page).toHaveURL(/#\/2\.1\.1$/);
        await expect(page.locator(".practice-panel")).toBeHidden();
        await page.evaluate(() => window.history.back());
        await expect(page).toHaveURL(/#\/2\.1$/);
    });

    test(`${where}: a refresh on the menu stays there, with everything collapsed`, async ({ page }) => {
        if (installed) {
            await asInstalled(page);
        }

        await openPlace(page, "2.1.1");
        await openMenu(page);
        await page.locator('[role=treeitem][data-id="3"] > .tree-row .tree-toggle').click();
        await expect(menuOpenItems(page)).not.toHaveCount(0);
        await page.evaluate(() => window.scrollTo(0, 0));

        await reload(page);

        await expect(page.locator("#app-sidebar")).toBeVisible();
        await expect(menuOpenItems(page)).toHaveCount(0);
        expect(await scrolled(page)).toEqual([0, 0, 0]);
        await expect(page).toHaveURL(/#\/2\.1\.1$/);
    });
}

for (const [place, id] of [
    ["menu", ""],
    ["page", "2.1.1"],
]) {
    test(`a refresh closes a search on the ${place} and removes its highlights`, async ({ page }) => {
        if (id) {
            await openPlace(page, id);
        } else {
            await page.goto("/?tutorial=csharp-v2");
        }

        await page.getByRole("button", { name: "Search", exact: true }).click();
        await page.locator("#menu-search").fill("type");
        const marked = () => page.evaluate(() => document.querySelectorAll("mark").length + CSS.highlights.size);
        // Typed as soon as the page opens, so the menu redraws for each content file that arrives. On a slow test
        // computer the first highlight can take longer than the usual 5 seconds.
        await expect.poll(marked, { timeout: 15_000 }).toBeGreaterThan(0);

        await reload(page);

        await expect(page.locator(".searchbox-card")).toHaveCount(0);
        expect(await marked()).toBe(0);
        await page.getByRole("button", { name: "Search", exact: true }).click();
        await expect(page.locator("#menu-search")).toHaveValue("");
    });
}
