/** The row of up badges at the end of a subsection, on every screen size. */
import { expect, openPlace, test } from "./fixtures.ts";

test("the up badges stand together in the middle, one for each level", async ({ page, viewport }) => {
    await openPlace(page, "1.1.1");
    const end = page.locator(".app-main .subsection-end").first();
    const row = end.locator(".back-row");
    const badges = row.getByRole("button");

    await expect(badges).toHaveText([/^↑\s*M1$/, /^↑\s*L1$/, /^↑\s*T1$/, /^↑\s*S1$/, /^↑\s*s1\.1$/]);
    await row.scrollIntoViewIfNeeded();

    const box = (await row.boundingBox())!;
    const boxes = await Promise.all((await badges.all()).map(async (badge) => (await badge.boundingBox())!));

    // Nothing sticks out.
    expect(boxes.filter((b) => b.x < box.x - 1 || b.x + b.width > box.x + box.width + 1)).toEqual([]);

    // "The row wraps only on very narrow phones."
    if (viewport!.width >= 360) {
        expect(new Set(boxes.map((b) => Math.round(b.y))).size).toBe(1);

        // Centred, and 16px apart on wide screens; a phone leaves 5px between their frames, which is 13px.
        const last = boxes.at(-1)!;
        expect(Math.abs(boxes[0].x - box.x - (box.x + box.width - last.x - last.width))).toBeLessThanOrEqual(1);
        expect(boxes.slice(1).map((b, i) => Math.round(b.x - boxes[i].x - boxes[i].width))).toEqual(
            Array(4).fill(viewport!.width <= 600 ? 13 : 16),
        );
    }
});
