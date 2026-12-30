import { expect, openMenu, openPlace, test } from "./fixtures";

test("renders the V3 operating lesson and keeps its edition separate", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("ChatGPT Advanced Tutorial V3", { exact: true })).toBeVisible();

    await openPlace(page, "1.1.1", "chatgpt-v3");
    const main = page.locator(".app-main .lesson-page");
    await expect(main.getByText("Choose the surface after the Chat and Work rollout", { exact: true })).toBeVisible();
    await expect(main.locator(".explanation strong").first()).toBeVisible();
    await expect(main.locator(".explanation ol").first().getByRole("listitem")).toHaveCount(3);
    const example = main.getByRole("figure", { name: /^Example 1\b/ }).first();
    await example.getByRole("button", { name: "Example 1", exact: true }).click();
    await expect(example.getByText("Compare explanation, artifact and code-review paths", { exact: true })).toBeVisible();

    const toggle = page.getByRole("button", { name: "Contents menu", exact: true });
    if ((page.viewportSize()?.width ?? 0) <= 800 && (await page.locator("#app-sidebar").isVisible())) {
        await toggle.click();
    }
    const search = page.getByRole("button", { name: "Search", exact: true });
    if (!(await search.isVisible())) {
        await page.getByRole("button", { name: "App buttons", exact: true }).click();
    }
    await search.click();
    await page.getByRole("searchbox", { name: "Search this page" }).fill("three-part preflight");
    await expect(page.getByRole("status").filter({ hasText: /^1 of / })).toBeVisible();

    await openPlace(page, "1.1.1", "chatgpt-v2");
    await expect(main.getByText("Model and host responsibilities", { exact: true }).first()).toBeVisible();
    await expect(main.getByText("Choose the surface after the Chat and Work rollout", { exact: true })).toHaveCount(0);
    await openMenu(page);
    await expect(page).toHaveURL(/tutorial=chatgpt-v2/);
});

test("checks a Module 2 project-boundary answer and opens the matching interview", async ({ page }) => {
    await openPlace(page, "2.2.1", "chatgpt-v3");
    await expect(page.getByRole("heading", { name: "Verify project boundaries with synthetic sources" })).toBeVisible();

    const opener = page.getByRole("button", { name: "Quiz on T1, 6 questions", exact: true });
    await opener.click();
    const dialog = page.getByRole("dialog", { name: /^Quiz:/ });
    await expect(dialog).toBeVisible();
    const firstQuestion = dialog.locator(".quiz-question").first();
    await firstQuestion.getByLabel("Automatic project-only memory for shared projects").click();
    await expect(firstQuestion.getByText("Correct.", { exact: true })).toBeVisible();
    await dialog.getByLabel("Close", { exact: true }).click();
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: "Interview on T1, 2 questions", exact: true }).click();
    const interview = page.getByRole("dialog", { name: /^Interview:/ });
    const card = interview.locator(".interview-card").first();
    await card.getByRole("button", { name: "Show answer", exact: true }).first().click();
    await expect(card.getByText(/Use two disposable projects and one unique synthetic identifier/)).toBeVisible();
});

test("renders the artifact reconciliation example and its assessment", async ({ page }) => {
    await openPlace(page, "3.1.2", "chatgpt-v3");

    const article = page.getByRole("article").filter({
        has: page.getByRole("heading", { name: "Audit a generated table against a fixture" }),
    });

    const example = article.getByRole("figure", { name: /^Example 1\b/ });
    await example.getByRole("button", { name: "Example 1", exact: true }).click();
    await expect(example.getByText("Reconcile JSON exports by stable row ID", { exact: true })).toBeVisible();
    await expect(example.getByText("node reconcile-artifact.mjs --self-test", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Quiz on T2, 6 questions", exact: true }).click();

    const question = page
        .getByRole("dialog", { name: /^Quiz:/ })
        .locator(".quiz-question")
        .first();

    await question.getByLabel("Join both sets by stable ID and compare missing, extra and mismatched rows").click();
    await expect(question.getByText("Correct.", { exact: true })).toBeVisible();
});

test("opens the Enterprise migration subsection and its linked quiz", async ({ page }) => {
    await openPlace(page, "4.1.1.2.1", "chatgpt-v3");
    await expect(page.getByRole("heading", { name: "Replace a legacy custom action and verify parity" })).toBeVisible();

    const quiz = page.getByRole("button", { name: "Quiz on s2.1, 3 questions", exact: true });
    await quiz.click();

    const dialog = page.getByRole("dialog", { name: /^Quiz:/ });
    await expect(
        dialog.getByText("A legacy custom GPT action automatically transfers and operates unchanged in its replacement plugin."),
    ).toBeVisible();
});

test("renders the Codex static rules lab and distinguishes a denied rule decision", async ({ page }) => {
    await openPlace(page, "5.2.2", "chatgpt-v3");
    const heading = page.getByRole("heading", { name: "Diagnose blocked actions without weakening policy" });
    await expect(heading).toBeVisible();

    const figure = page.getByRole("figure", { name: /^Example 1\b/ }).first();
    await figure.getByRole("button", { name: "Example 1", exact: true }).click();
    await expect(figure.getByText("Evaluate a rule without performing the matched operation", { exact: true })).toBeVisible();
    await expect(figure.getByText("node test-execpolicy.mjs codex", { exact: true })).toBeVisible();
});

test("opens the linked-worktree exercise and its verification question", async ({ page }) => {
    await openPlace(page, "6.1.1", "chatgpt-v3");
    await expect(page.getByRole("heading", { name: "Create and verify a disposable worktree" })).toBeVisible();

    const example = page.getByRole("figure", { name: /^Example 1\b/ }).first();
    await example.getByRole("button", { name: "Example 1", exact: true }).click();
    await expect(example.getByText("node verify-isolation.mjs", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Quiz on T1, 12 questions", exact: true }).click();

    const first = page
        .getByRole("dialog", { name: /^Quiz:/ })
        .locator(".quiz-question")
        .first();

    await first.getByLabel("Each working directory and index").click();
    await expect(first.getByText("Correct.", { exact: true })).toBeVisible();
});
