import { expect, openPlace, test } from "./fixtures";
import { type Locator } from "@playwright/test";

const edition = "csharp-v2";

async function expectImageLoaded(image: Locator) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
    await expect(image).toHaveAttribute("alt", /\S/);
}

test("threading pilot diagrams and SVG illustrations render with their accessible descriptions", async ({ page }) => {
    for (const topic of ["14.1.1", "14.1.3", "14.3.2", "14.4.1", "14.7.1"]) {
        await openPlace(page, topic, edition);
        const diagram = page.locator(".tutorial-diagram-image").first();
        await expectImageLoaded(diagram);
        // Narrow screens shrink a diagram to the lesson column; wide ones leave it at its own size.
        await expect(diagram).toHaveCSS("max-inline-size", page.viewportSize()!.width <= 800 ? "100%" : "none");
    }

    const diagram = page.locator(".tutorial-diagram-image").first();
    const lightSource = await diagram.getAttribute("src");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(diagram).not.toHaveAttribute("src", lightSource!);
    await expectImageLoaded(diagram);

    await openPlace(page, "14.6.3", edition);
    await expectImageLoaded(page.locator('[data-visual-type="image"] img'));
});

test("all chart variants and comparison tables stay within the lesson column", async ({ page }) => {
    const samples = [
        { topic: "9.3.3", plot: "polyline" },
        { topic: "14.6.3", plot: "rect" },
        { topic: "24.3.1", plot: "circle" },
        { topic: "24.2.1", plot: "circle[stroke-dasharray]" },
    ];

    for (const { topic, plot } of samples) {
        await openPlace(page, topic, edition);
        const charts = page.locator('[data-visual-type="chart"]');
        await expect(charts.locator("svg " + plot).first()).toBeVisible();

        // A topic can hold more than one chart, and each one has to pass.
        for (const chart of await charts.all()) {
            await expect(chart.getByRole("img")).toHaveAccessibleName(/\S/);
            await expect(chart.getByText("Illustrative data", { exact: true })).toBeVisible();

            const dataToggle = chart.getByText("View chart data", { exact: true });
            if (await dataToggle.count()) {
                await dataToggle.click();
                await expect(chart.getByRole("columnheader", { name: "Series" })).toBeVisible();
            }

            expect(await chart.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
        }
    }

    await openPlace(page, "9.3.3", edition);
    const table = page.getByRole("table", { name: "Choose for the dominant operation" });
    await expect(table.getByRole("columnheader", { name: "Trade-off" })).toBeVisible();
    await expect(table.getByRole("rowheader", { name: "Queue<T>" })).toBeVisible();

    const figure = page.locator('[data-visual-type="table"]');
    expect(await figure.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);

    // Narrow screens fit the table to the column, so there is nothing to scroll sideways.
    if (page.viewportSize()!.width <= 800) {
        const scroll = figure.locator(".tutorial-visual-scroll");
        expect(await scroll.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
    }
});

test("malformed definitions and missing images leave the surrounding topic usable", async ({ page }) => {
    await page.route("**/content/csharp-v2/lessons/module-01.json", async (route) => {
        const response = await route.fetch();
        const lesson = await response.json();

        lesson.children[0].children[2].children[0].children[0].visuals = [
            { type: "table", description: "Misaligned row", columns: ["A", "B"], rows: [["Only A"]] },
            { type: "diagram", description: "Expected diagram description", definition: "flowchart TD\nBroken[" },
            { type: "image", alt: "Expected illustration description", src: "images/testing/not-found.png" },
        ];
        await route.fulfill({ response, json: lesson });
    });
    await page.route("**/images/testing/not-found.png", (route) => route.fulfill({ status: 404 }));

    await openPlace(page, "1.1.3", edition);
    await expect(page.getByText("Visual unavailable.", { exact: true })).toBeVisible();
    await expect(page.getByText("Diagram unavailable. Expected diagram description")).toBeVisible();
    const missingImage = page.locator('[data-visual-type="image"]');
    await missingImage.scrollIntoViewIfNeeded();
    await expect(missingImage.getByText("Image unavailable. Expected illustration description")).toBeVisible();
    await expect(page.getByRole("button", { name: /^Interview on T3\b/ })).toBeVisible();
});
