/** The front page's header keeps "Tutorials" and the buttons on one row, at any width and text size. */
import { expect, test } from "./fixtures.ts";
import type { Page } from "@playwright/test";

async function rows(page: import("@playwright/test").Page) {
    // The front page arrives in its own file, just after the page has loaded.
    await page.locator(".home-header h1").waitFor();

    return page.evaluate(() => {
        const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        const title = document.querySelector<HTMLElement>(".home-header h1")!;

        return {
            title: box(".home-header h1"),
            nav: box(".home-header nav"),
            titleCutOff: title.scrollWidth > title.clientWidth + 1,
        };
    });
}

// The text size set in the browser or on the device, which the app follows until the reader chooses another.
for (const textSize of [16, 21, 24]) {
    for (const width of [290, 360, 412, 820, 1280]) {
        test(`title and buttons share a row at ${width}px with ${textSize}px text`, async ({ page }) => {
            const session = await page.context().newCDPSession(page);
            await session.send("Page.enable");
            await session.send("Page.setFontSizes", { fontSizes: { standard: textSize } });
            // As "Reset to System Settings" in Options leaves it.
            await page.addInitScript(() =>
                localStorage.setItem("csharp-tutorial:font-settings:v4", JSON.stringify({ followSystemSize: true })),
            );
            await page.setViewportSize({ width, height: 800 });
            await page.goto("/");
            const { title, nav, titleCutOff } = await rows(page);

            expect(titleCutOff).toBe(false);
            expect(nav.left).toBeGreaterThanOrEqual(title.right - 1);
            expect(nav.right).toBeLessThanOrEqual(width);
            expect(Math.abs(nav.top + nav.height / 2 - (title.top + title.height / 2))).toBeLessThan(8);
        });
    }
}

// As on a computer whose system font is wide, which is where the title was once cut off.
for (const width of [290, 360, 412, 820]) {
    test(`a wide font doesn't cut the title off at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto("/");
        await page.addStyleTag({ content: `.app-header, .app-header * { font-family: "DejaVu Sans" !important }` });
        const { title, nav, titleCutOff } = await rows(page);

        expect(titleCutOff).toBe(false);
        expect(nav.left).toBeGreaterThanOrEqual(title.right - 1);
        expect(nav.right).toBeLessThanOrEqual(width);
    });
}

/** Use a database-backed catalog entry to exercise warnings even when the shipped tutorials are all static. */
async function useDatabaseBackedClaude(page: Page) {
    await page.route("**/assets/index-*.js", async (route) => {
        const response = await route.fetch();
        const script = await response.text();
        const claude = /id:\s*["'`]claude["'`]/.exec(script);
        const next = /id:\s*["'`]react-v2["'`]/.exec(script);
        expect(claude).not.toBeNull();
        expect(next).not.toBeNull();

        const start = claude!.index;
        const end = next!.index;
        const entry = script.slice(start, end);
        const fixture = entry.replace(/staticOnly:\s*(?:!0|true)(?=\s*[,}])/, "staticOnly:false");
        expect(fixture).not.toBe(entry);
        await route.fulfill({ response, body: script.slice(0, start) + fixture + script.slice(end) });
    });
}

// The warning sign joins the title when the database is behind the files; an empty fingerprint counts as behind.
for (const width of [290, 360, 820, 1280]) {
    test(`the warning sign stands beside the title at ${width}px`, async ({ page }) => {
        await useDatabaseBackedClaude(page);
        await page
            .context()
            .route("https://*.azurewebsites.net/api/**", (route) =>
                route.fulfill({ json: [{ id: "claude", contentHash: null }] }),
            );
        await page.setViewportSize({ width, height: 800 });
        await page.goto("/");
        const sign = page.getByRole("button", { name: "Warnings (1)" });
        await expect(sign).toBeVisible();
        const { nav, titleCutOff } = await rows(page);
        const text = (await page.locator(".home-header h1 span").boundingBox())!;
        const box = (await sign.boundingBox())!;

        expect(titleCutOff).toBe(false);
        expect(box.x).toBeGreaterThanOrEqual(text.x + text.width);
        expect(box.x + box.width).toBeLessThanOrEqual(nav.left);
        expect(Math.abs(box.y + box.height / 2 - (text.y + text.height / 2))).toBeLessThan(3);
        await sign.click();
        await expect(page.getByRole("dialog", { name: "Warnings" })).toContainText("JSON files are out of sync");
    });
}

for (const width of [290, 360, 820, 1280]) {
    test(`a tutorial that is behind has a warning in its expanded controls at ${width}px`, async ({ page }) => {
        await useDatabaseBackedClaude(page);
        await page
            .context()
            .route("https://*.azurewebsites.net/api/**", (route) =>
                route.fulfill({ json: [{ id: "claude", contentHash: "old", contentFiles: {} }] }),
            );
        await page.setViewportSize({ width, height: 800 });
        await page.goto("/");
        const sign = page.getByRole("button", { name: "Warnings for Claude" });
        await expect(sign).toBeHidden();
        await page.getByText("Claude", { exact: true }).click();
        await expect(sign).toBeVisible();
        await sign.click();
        const dialog = page.getByRole("dialog", { name: "Warnings" });
        await expect(dialog).toContainText("Claude");
        await expect(dialog).toContainText("lesson new");
    });
}
