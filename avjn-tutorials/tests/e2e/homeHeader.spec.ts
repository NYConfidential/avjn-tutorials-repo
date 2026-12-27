/** The front page's header keeps "Tutorials" and the buttons on one row, at any width and text size. */
import { expect, test } from "./fixtures.ts";

async function rows(page: import("@playwright/test").Page) {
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
            // As "Reset to system default" in Options leaves it.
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
