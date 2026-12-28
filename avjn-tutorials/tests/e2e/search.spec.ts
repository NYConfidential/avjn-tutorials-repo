/** The search card: its drop-downs, what they say is picked, and matches. */
import { expect, openMenu, openPlace, test } from "./fixtures.ts";

test("searches everywhere by default and lists what is picked", async ({ page }) => {
    await page.goto("/?tutorial=csharp");
    await openMenu(page);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page.getByRole("searchbox", { name: "Search menu items" })).toBeFocused();

    const phone = (page.viewportSize()?.width ?? 0) <= 600;

    if (phone) {
        await page.locator(".searchbox-toggle").click();
    }

    const places = page.getByRole("list", { name: "Selected: Look in" }).getByRole("listitem");
    await expect(places).toHaveCount(6);

    await page.getByRole("button", { name: "Look in: All" }).click();
    await page.getByRole("checkbox", { name: "Quizzes" }).uncheck();
    await expect(places).toHaveCount(5);

    await page.getByRole("button", { name: "Matching: Contains" }).click();
    await page.getByRole("radio", { name: "Starts with" }).check();
    await page.getByRole("checkbox", { name: "Case sensitive" }).check();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("list", { name: "Selected: Matching" }).getByRole("listitem")).toHaveText([
        "Starts with",
        "Exact phrase",
        "Case sensitive",
    ]);

    await page.getByRole("searchbox").fill("class");
    await expect(page.getByRole("status").filter({ hasText: /^1 of \d+/ })).toBeVisible();

    // The first match comes right under the search card, and stays there when the badges widen to take their counts.
    // The box keeps the cursor.
    await expect(page.locator("html")).toHaveAttribute("data-counting", "");
    await expect
        .poll(async () => {
            const card = await page.locator(".app-sidebar .searchbox-top").boundingBox();
            const row = await page.locator(".app-sidebar .hit-current").first().boundingBox();
            return Math.abs(row!.y - (card!.y + card!.height));
        })
        .toBeLessThan(3);
    await expect(page.getByRole("searchbox")).toBeFocused();
});

test("over a lesson it searches that page first, then elsewhere", async ({ page }) => {
    await openPlace(page, "1.1.1");

    // On a phone the pick has hidden the menu; wider screens show the lesson beside it. A tablet's stacked menu, open
    // above the lesson, would be searched instead, so it is closed.
    const toggle = page.getByRole("button", { name: "Contents menu", exact: true });
    const width = page.viewportSize()?.width ?? 0;

    if (width <= 800 && (await page.locator("#app-sidebar").isVisible())) {
        await toggle.click();
    }

    await page.getByRole("button", { name: "Search", exact: true }).click();
    const box = page.getByRole("searchbox", { name: "Search this page" });
    await expect(box).toBeFocused();

    // A phone's options start closed, to leave room above the keyboard.
    const phone = width <= 600;
    const options = page.locator(".searchbox-toggle");
    await expect(options).toHaveAttribute("aria-expanded", String(!phone));
    await expect(options).toHaveText("Page search options(default)");

    // The row between ‹ and › asks for two characters until it has them.
    const hint = page.getByText(phone ? "Type 2+ characters" : "Type 2 or more characters.");
    await box.fill("t");
    await expect(hint).toBeVisible();
    await box.fill("the");
    await expect(hint).toBeHidden();
    await expect(options).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("status").filter({ hasText: /^1 of \d+/ })).toBeVisible();
    // Elsewhere stays between ‹ and ›, and ‹‹‹ › ››› go to the ends.
    // It counts the matches in the rest of the tutorial, of which "the" has many.
    const elsewhere = page.getByRole("button", { name: /^Elsewhere \([1-9]\d*\)/ });
    await expect(elsewhere).toBeVisible();
    await page.getByRole("button", { name: "Next match" }).click();
    await expect(page.getByRole("status").filter({ hasText: /^2 of \d+/ })).toBeVisible();
    await expect(elsewhere).toBeVisible();
    await page.getByRole("button", { name: "Last match" }).click();
    await expect(page.getByRole("status").filter({ hasText: /^(\d+) of \1$/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "Last match" })).toBeDisabled();
    await page.getByRole("button", { name: "First match" }).click();
    await expect(page.getByRole("status").filter({ hasText: /^1 of \d+/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "First match" })).toBeDisabled();

    await page.getByRole("button", { name: /^Elsewhere \(\d+\)/ }).click();

    // The menu shows its first match and takes the focus, so no keyboard opens.
    await expect(page.getByRole("searchbox", { name: "Search menu items" })).not.toBeFocused();
    const first = page.locator(".app-sidebar [role=treeitem]:focus");
    await expect(first).toBeVisible();
    await expect(first.locator("> .tree-row")).toBeInViewport();
    // It sits right under the search card.
    await expect
        .poll(async () => {
            const card = await page.locator(".app-sidebar .searchbox-top").boundingBox();
            const row = await first.locator("> .tree-row").boundingBox();
            return Math.abs(row!.y - (card!.y + card!.height));
        })
        .toBeLessThan(3);
    await expect(page.getByRole("searchbox", { name: "Search menu items" })).toHaveValue("the");
});

test("a menu result opens its page at the first match, and coming back keeps the results", async ({ page }) => {
    await page.goto("/?tutorial=csharp");
    await openMenu(page);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await page.getByRole("searchbox").fill("runtime");

    const row = page.locator('[data-id="1.1.1.1.1"] > .tree-row');
    const badge = row.locator(".level-label");
    await expect(badge).toHaveText(/^s1\.1 \(\d+\)$/, { timeout: 15000 });
    await row.locator(".tree-title").click();

    const box = page.getByRole("searchbox", { name: "Search this page" });
    await expect(box).toHaveValue("runtime");
    await expect(page.getByRole("status").filter({ hasText: /^\d+ of \d+$/ })).toBeVisible();

    // A phone's menu is hidden by the pick; wider screens still show the results beside the page.
    await openMenu(page);
    await expect(badge).toHaveText(/\(\d+\)$/);
});

test("a search counts matches in the badges, one width a level, until it is closed", async ({ page }) => {
    await page.goto("/?tutorial=csharp");
    await openMenu(page);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await page.getByRole("searchbox").fill("runtime");

    const badges = page.locator(".app-sidebar .tree-module > .tree-row > .level-label");
    await expect(badges.first()).toHaveText(/^M1 \(\d+\)$/, { timeout: 15000 });

    // Every module's badge is as wide as the widest, while the counts change with what is typed.
    const spread = () =>
        badges.evaluateAll((all) => {
            const widths = all.map((one) => one.getBoundingClientRect().width);
            return Math.max(...widths) - Math.min(...widths);
        });

    await expect.poll(spread).toBeLessThan(1);
    await page.getByRole("searchbox").fill("the");
    await expect.poll(spread).toBeLessThan(1);

    // A module only lists its lessons, which carry their counts too, and the search stays where it was.
    await page.locator('[data-id="1"] > .tree-row .tree-title').click();
    await expect(page.locator(".app-main .lesson-overview .level-label").first()).toHaveText(/^L1 \(\d+\)$/);
    await openMenu(page);
    await expect(page.getByRole("searchbox", { name: "Search menu items" })).toBeVisible();
    await page.getByRole("button", { name: "Close search" }).click();
    await expect(badges.first()).toHaveText("M1");
});

test("unticking All leaves nothing to search, and says so until a place is ticked", async ({ page }) => {
    await page.goto("/?tutorial=csharp");
    await openMenu(page);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    const phone = (page.viewportSize()?.width ?? 0) <= 600;

    if (phone) {
        await page.locator(".searchbox-toggle").click();
    }

    await page.getByRole("button", { name: "Look in: All" }).click();
    await page.getByRole("checkbox", { name: "All" }).uncheck();
    await expect(page.getByRole("checkbox", { name: "Titles" })).not.toBeChecked();
    await expect(page.getByRole("alert")).toContainText("not complete");

    await page.getByRole("checkbox", { name: "Titles" }).check();
    await expect(page.getByRole("alert")).toBeHidden();

    // Look in isn't kept: a fresh visit has everything ticked again.
    await page.reload();
    await openMenu(page);
    await page.getByRole("button", { name: "Search", exact: true }).click();

    if (phone) {
        await page.locator(".searchbox-toggle").click();
    }

    await expect(page.getByRole("button", { name: "Look in: All" })).toBeVisible();
});

test("a tap on the header brings the search back to the top", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) <= 600, "a phone's search box has no header");
    await page.goto("/?tutorial=csharp");
    await openMenu(page);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("button", { name: "Search menu items: move to the top" }).click();
    await expect.poll(async () => (await page.locator(".searchbox-card").boundingBox())?.y ?? 99).toBeLessThan(90);
});

test("the search over a short page goes to the top of a phone's screen", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 800, "wider screens scroll the lesson pane, not the page");
    await openPlace(page, "1");

    const toggle = page.getByRole("button", { name: "Contents menu", exact: true });

    if (await page.locator("#app-sidebar").isVisible()) {
        await toggle.click();
    }

    await page.getByRole("button", { name: "Search", exact: true }).click();
    const card = page.locator(".page-search .searchbox-card");
    // On a phone the header's bar stays above the box.
    const limit = (page.viewportSize()?.width ?? 0) <= 600 ? 61 : 12;
    await expect.poll(async () => (await card.boundingBox())?.y ?? 99).toBeLessThan(limit);
});

test("selected text offers Search in app, which searches for it", async ({ page }) => {
    await openPlace(page, "1.1.1");

    // Selects the first "runtime" in the lesson's text, as a long press or a double click would.
    await expect(page.locator(".app-main p").first()).toBeVisible();
    await page.evaluate(() => {
        const walker = document.createTreeWalker(document.querySelector(".app-main")!, NodeFilter.SHOW_TEXT);

        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const at = node.textContent!.indexOf("runtime");

            if (at >= 0 && node.parentElement!.closest("p, li")) {
                node.parentElement!.scrollIntoView({ block: "center" });
                const range = document.createRange();
                range.setStart(node, at);
                range.setEnd(node, at + "runtime".length);
                window.getSelection()!.removeAllRanges();
                window.getSelection()!.addRange(range);
                return;
            }
        }
    });

    const chip = page.getByRole("button", { name: "Search in app" });
    await expect(chip).toBeInViewport();
    await chip.click();

    const box = page.getByRole("searchbox", { name: "Search this page" });
    await expect(box).toHaveValue("runtime");
    await expect(box).not.toBeFocused();
    await expect(page.getByRole("status").filter({ hasText: /^1 of \d+/ })).toBeVisible();
    await expect(chip).toBeHidden();
});

test("Menu Search stands in the header while the menu is beside the page, and trades places with Search", async ({ page }) => {
    await openPlace(page, "1.1.1");
    const menuSearch = page.getByRole("button", { name: "Menu Search", exact: true });

    if ((page.viewportSize()?.width ?? 0) <= 800) {
        await expect(menuSearch).toHaveCount(0);
        return;
    }

    const inPage = page.getByRole("searchbox", { name: "Search this page" });
    const inMenu = page.getByRole("searchbox", { name: "Search menu items" });
    const search = page.getByRole("button", { name: "Search", exact: true });

    await search.click();
    await inPage.fill("class");

    // One box at a time, and what is typed goes with it.
    await menuSearch.click();
    await expect(inMenu).toHaveValue("class");
    await expect(inPage).toHaveCount(0);
    await search.click();
    await expect(inPage).toHaveValue("class");
    await expect(inMenu).toHaveCount(0);

    // A result opens its page with the results still in the menu, and Menu Search returns to them.
    await menuSearch.click();
    // The counts say which page a pick searches, so they are waited for.
    await expect(page.locator("html")).toHaveAttribute("data-counting", "");
    await page.locator(".app-sidebar .tree-row.hit").nth(1).click();
    await expect(inPage).toHaveValue("class");
    await expect(page.locator(".app-sidebar .tree-row.hit").first()).toBeVisible();
    await menuSearch.click();
    await expect(inMenu).toHaveValue("class");

    // A second press closes it, and hiding the menu takes the button away.
    await menuSearch.click();
    await expect(page.getByRole("searchbox")).toHaveCount(0);
    await page.getByRole("button", { name: "Contents menu", exact: true }).click();
    await expect(menuSearch).toHaveCount(0);
});

test("magnifies the current match inside the menu, and nothing on the card can be selected", async ({ page }) => {
    await page.goto("/?tutorial=csharp");
    await openMenu(page);
    const header = page.getByRole("button", { name: "Menu Search", exact: true });
    await ((await header.isVisible()) ? header : page.getByRole("button", { name: "Search", exact: true })).click();
    await page.getByRole("searchbox", { name: "Search menu items" }).fill("sdk");

    const row = page.locator(".app-sidebar .tree-row[data-enlarged]");

    // A top row, then deeper ones: each stays in its place in the menu, spills nothing and covers no other row.
    for (let step = 0; step < 4; step++) {
        await expect(row).toHaveCount(1);
        await expect(row).toHaveClass(/hit-current/);
        await expect
            .poll(() =>
                row.evaluate((element) => {
                    const box = element.getBoundingClientRect();
                    const tree = element.closest('[role="tree"]')!;
                    const menu = tree.getBoundingClientRect();
                    const rows = [...tree.querySelectorAll(".tree-row")];
                    const at = rows.indexOf(element);
                    const above = rows[at - 1]?.getBoundingClientRect().bottom ?? box.top;
                    const below = rows[at + 1]?.getBoundingClientRect().top ?? box.bottom;

                    return (
                        box.left >= menu.left - 1 &&
                        box.right <= menu.right + 1 &&
                        above <= box.top + 1 &&
                        below >= box.bottom - 1 &&
                        element.scrollWidth <= element.clientWidth + 1
                    );
                }),
            )
            .toBe(true);
        await page.getByRole("button", { name: "Next match" }).click();
    }

    // Scrolling leaves it big. A tap elsewhere doesn't, nor does its border stay, until the next step.
    await page.mouse.wheel(0, 100);
    await expect(row).toHaveCount(1);
    await page.getByRole("searchbox", { name: "Search menu items" }).click();
    await expect(row).toHaveCount(0);
    await expect(page.locator(".app-sidebar .tree-row.hit-current")).toHaveCSS("outline-style", "none");
    await page.getByRole("button", { name: "Next match" }).click();
    await expect(row).toHaveCount(1);

    await expect(page.locator(".searchbox-card")).toHaveCSS("user-select", "none");
    await expect(page.getByRole("searchbox", { name: "Search menu items" })).toHaveCSS("user-select", "text");

    await page.getByRole("button", { name: "Close search" }).click();
    await expect(row).toHaveCount(0);
});

test("a tap on the magnified match brings it back to size and opens its page", async ({ page }) => {
    await page.goto("/?tutorial=csharp");
    await openMenu(page);
    const header = page.getByRole("button", { name: "Menu Search", exact: true });
    await ((await header.isVisible()) ? header : page.getByRole("button", { name: "Search", exact: true })).click();
    await page.getByRole("searchbox", { name: "Search menu items" }).fill("sdk vs. runtime");
    // The counts say which page a pick searches, so they are waited for.
    await expect(page.locator("html")).toHaveAttribute("data-counting", "");

    const row = page.locator(".app-sidebar .tree-row[data-enlarged]");
    await expect(row).toContainText("runtime");
    await row.locator(".tree-title").click();

    await expect(page.locator(".app-main .lesson-page")).toBeVisible();
    await openMenu(page);
    await expect(page.locator(".app-sidebar .tree-row[data-enlarged]")).toHaveCount(0);
});
