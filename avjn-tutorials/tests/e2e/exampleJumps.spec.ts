import type { ContentNode, ModuleContent } from "../../src/types/lesson";
import { expect, openPlace, test } from "./fixtures";
import type { Locator } from "@playwright/test";

const subsection = "4.2.2.1.2";
const topic = "4.2.2";

/** A lesson has at least two examples, with no upper limit: one button for each, numbered in order. */
async function expectNumberedJumps(buttons: Locator) {
    await expect(buttons.nth(1)).toBeVisible();
    const count = await buttons.count();
    await expect(buttons).toHaveText(Array.from({ length: count }, (_, index) => `Example ${index + 1} ↓`));
}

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
                await example.getByRole("button", { name: "Back to Lesson", exact: true }).click();
            } else {
                await page.evaluate(() => window.history.back());
            }

            await expect(page).toHaveURL(/#\/4\.2\.2$/);
            await expect(jump).toBeFocused();
            await expect.poll(() => position(jump)).toEqual(before);
        }
    });
}

test("Back to Lesson floats within a long example and scrolls away with it", async ({ page }) => {
    const id = "14.7.2.2.2";
    await openPlace(page, "14.7.2", "csharp-v2");
    const example = page.locator(`[id="${id}-example-1"]`);
    const jump = page.locator(`[id="${id}-example-1-link"]`);
    const back = example.getByRole("button", { name: "Back to Lesson", exact: true });
    const reader = page.locator(".app-main");

    await jump.click();
    await expect(back).toBeInViewport();

    const bottomGap = () =>
        back.evaluate((button) =>
            Math.round(
                Math.min(window.innerHeight, button.closest(".app-main")!.getBoundingClientRect().bottom) -
                    button.getBoundingClientRect().bottom,
            ),
        );

    const before = await bottomGap();
    expect(before).toBeLessThanOrEqual(48);

    const initialTop = await example.evaluate((node) => node.getBoundingClientRect().top);
    await reader.evaluate((node) => {
        const scroller = getComputedStyle(node).overflowY === "visible" ? window : node;

        scroller.scrollBy(0, 120);
    });
    await expect.poll(() => example.evaluate((node) => node.getBoundingClientRect().top)).toBeLessThan(initialTop);
    await expect(back).toBeInViewport();
    await expect.poll(bottomGap).toBe(before);

    await page.locator(".lesson-page").evaluate((node) => node.scrollIntoView({ block: "start" }));
    await expect(back).toHaveCount(0);
});

test("examples stay collapsed after scrolling away and reopen from either control", async ({ page }) => {
    const id = "14.1.1.1.1";
    await openPlace(page, "14.1.1", "csharp-v2");
    const section = page.locator(`[id="${id}"]`);
    const example = section.locator(`[id="${id}-example-1"]`);
    const jump = section.locator(`[id="${id}-example-1-link"]`);
    const heading = example.getByRole("button", { name: "Example 1", exact: true });
    const bottom = section.locator(".subsection-end");

    await jump.click();
    await expect(heading).toHaveAttribute("aria-expanded", "true");
    await expect(heading).toBeInViewport();

    // An example can be taller than the viewport; keep it open while the reader reaches its last control.
    const back = example.getByRole("button", { name: "Back to Lesson", exact: true });
    await back.evaluate((element) => element.scrollIntoView({ block: "center" }));
    await expect(back).toBeInViewport();
    await expect(heading).toHaveAttribute("aria-expanded", "true");

    await bottom.evaluate((element) => element.scrollIntoView({ block: "start" }));
    await expect(example).not.toBeInViewport();
    await expect(heading).toHaveAttribute("aria-expanded", "false");

    await heading.evaluate((element) => element.scrollIntoView({ block: "center" }));
    await expect(heading).toBeInViewport();
    await expect(heading).toHaveAttribute("aria-expanded", "false");
    await heading.click();
    await expect(heading).toHaveAttribute("aria-expanded", "true");

    // Opening scrolls the box to the top over the next few frames; scrolling away before then would be undone.
    await page.evaluate(async () => {
        for (let frame = 0; frame < 4; frame++) {
            await new Promise(requestAnimationFrame);
        }
    });

    // Leaving the open box in the other direction also collapses it.
    await section.locator(".explanation").evaluate((element) => element.scrollIntoView({ block: "start" }));
    await expect(example).not.toBeInViewport();
    await expect(heading).toHaveAttribute("aria-expanded", "false");
    await jump.click();
    await expect(heading).toHaveAttribute("aria-expanded", "true");
    await expect(heading).toBeInViewport();
});

test("React TypeScript uses shared example jumps and restores reading position", async ({ page }) => {
    const topic = "1.1.1";
    const id = "1.1.1.1.1";
    const anchor = `${id}-example-2`;
    const section = page.locator(`[id="${id}"]`);
    const example = section.locator(`[id="${anchor}"]`);
    const jump = section.locator(`[id="${anchor}-link"]`);
    const heading = example.getByRole("button", { name: "Example 2", exact: true });
    const back = example.getByRole("button", { name: "Back to Lesson", exact: true });

    await openPlace(page, topic, "react-v2");
    await expect(section.locator(".skip-button")).toHaveCount(0);
    const explanation = section.locator(".explanation");
    const rows = explanation.locator(":scope > .example-jumps");
    await expectNumberedJumps(rows.getByRole("button"));
    await expect(rows).toHaveCount(4);

    const placements = [
        { buttons: ["Example 1"], concept: /user interfaces as a function of data/ },
        { buttons: ["Example 2"], concept: /the DOM in a browser, native views in React Native/ },
        { buttons: ["Example 3"], concept: /Passing a labelled count/ },
        { buttons: ["Example 4", "Example 5"], concept: /^Reference solutions$/ },
    ];

    for (const [index, { buttons, concept }] of placements.entries()) {
        const row = rows.nth(index);
        await expect(row.getByRole("button")).toHaveText(buttons.map((label) => `${label} ↓`));
        await expect(row.locator("xpath=preceding-sibling::*[1]")).toHaveText(concept);
    }
    await expect(explanation.locator(":scope > .example-jumps:last-child")).toHaveText(/Example 4 ↓\s*Example 5 ↓/);
    await expect(jump).toHaveCSS("padding-inline-start", "8px");
    await expect(jump).toHaveCSS("padding-inline-end", "8px");

    await jump.evaluate((element) => element.scrollIntoView({ block: "center" }));
    const readingTop = () => jump.evaluate((element) => Math.round(element.getBoundingClientRect().top));
    const before = await readingTop();
    await jump.click();
    await expect(page).toHaveURL(new RegExp(`${anchor}$`));
    await expect(heading).toHaveAttribute("aria-expanded", "true");
    await expect(heading).toBeInViewport();
    await expect(back).toBeInViewport();
    // T09 tracks the reader's existing 3 px document overflow at this width.
    const allowedPageOverflow = page.viewportSize()?.width === 290 ? 3 : 0;
    const pageOverflow = () => page.locator("html").evaluate((html) => html.scrollWidth - html.clientWidth);
    await expect.poll(pageOverflow).toBeLessThanOrEqual(allowedPageOverflow);

    const proseFits = () =>
        explanation.locator("p, li").evaluateAll((blocks) => blocks.every((block) => block.scrollWidth <= block.clientWidth));

    await expect.poll(proseFits).toBe(true);
    await back.click();
    await expect(page).toHaveURL(/#\/1\.1\.1$/);
    await expect(jump).toBeFocused();
    await expect.poll(readingTop).toBe(before);

    await page.evaluate(() => window.history.forward());
    await expect(page).toHaveURL(new RegExp(`${anchor}$`));
    await expect(heading).toHaveAttribute("aria-expanded", "true");
    await expect(heading).toBeInViewport();

    await openPlace(page, anchor, "react-v2");
    await expect(heading).toHaveAttribute("aria-expanded", "true");
    await expect(heading).toBeInViewport();
    await expect(back).toBeInViewport();

    await page.locator(".lesson-page").evaluate((element) => element.scrollIntoView({ block: "start" }));
    await expect(example).not.toBeInViewport();
    await expect(heading).toHaveAttribute("aria-expanded", "false");
    await heading.evaluate((element) => element.scrollIntoView({ block: "center" }));
    await expect(heading).toBeInViewport();
    await expect(heading).toHaveAttribute("aria-expanded", "false");
    await heading.click();
    await expect(heading).toHaveAttribute("aria-expanded", "true");
});

test("C# shows authored, default and empty example navigation", async ({ page }) => {
    const id = "30.1.2.1.1";
    const topic = id.split(".").slice(0, 3).join(".");
    await openPlace(page, topic, "csharp-v2");
    const section = page.locator(`[id="${id}"]`);
    const authoredRows = section.locator(".explanation > .example-jumps");
    await expect(authoredRows.nth(0)).toHaveText("Example 1 ↓");
    await expect(authoredRows.nth(1)).toHaveText("Example 2 ↓");
    await expect(section.getByRole("button", { name: /Skip if you know this/ })).toHaveCount(0);
    await section.locator(`[id="${id}-example-2-link"]`).click();
    const example = section.locator(`[id="${id}-example-2"]`);
    await expect(example.getByRole("button", { name: "Example 2", exact: true })).toHaveAttribute("aria-expanded", "true");
    await expect(example.getByRole("button", { name: "Back to Lesson", exact: true })).toBeAttached();

    const defaultId = "24.4.2.1.1";
    const emptyId = "24.4.2.2.1";

    // Simulate content with default positions and content with no examples.
    await page.route("**/csharp-v2/lessons/module-24.json", async (route) => {
        const response = await route.fetch();
        const content: ModuleContent = await response.json();

        const applyFixture = (node: ContentNode) => {
            if (node.level !== "subsection") {
                node.children.forEach(applyFixture);
            } else if (node.id === emptyId) {
                node.codeExamples = [];
            } else if (node.id === defaultId) {
                node.codeExamples.forEach((example) => delete example.linkAfter);
            }
        };

        applyFixture(content);
        await route.fulfill({ response, json: content });
    });
    await openPlace(page, "24.4.2", "csharp-v2");
    const defaultRows = page.locator(`[id="${defaultId}"] .explanation > .example-jumps:last-child button`);
    await expectNumberedJumps(defaultRows);
    const withoutExamples = page.locator(`[id="${emptyId}"]`);
    await expect(withoutExamples).toBeAttached();
    await expect(withoutExamples.locator(".skip-button, .example-jump")).toHaveCount(0);
});

test("Claude shows contextual example jumps from static files even when API content is requested", async ({ page }) => {
    const lessonRequests: string[] = [];
    page.on("request", (request) => {
        const url = new URL(request.url());
        if (url.pathname.includes("/api/tutorials/claude/lessons/")) {
            lessonRequests.push(url.pathname);
        }
    });
    await page.goto("/?tutorial=claude&source=api#/1.1.1");
    const article = page.locator('[id="1.1.1.1.1"]');
    const jump = article.locator(".explanation .example-jump");
    await expect(jump).toHaveText("Example 1 ↓");
    await expect(article.locator(".skip-button")).toHaveCount(0);
    const paragraph = jump.locator("xpath=../preceding-sibling::*[1]");
    await expect(paragraph).toContainText("A weak chain of reasoning");
    await jump.click();
    await expect(page).toHaveURL(/1\.1\.1\.1\.1-example-1$/);
    await expect(article.getByText("Which layer owns the problem?", { exact: true })).toBeVisible();
    await article.getByRole("button", { name: "Back to Lesson", exact: true }).click();
    await expect(jump).toBeFocused();
    expect(lessonRequests).toEqual([]);
});
