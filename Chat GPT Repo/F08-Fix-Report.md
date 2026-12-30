# F08 Responsive Assessment Fix

Branch `fix/f08-responsive-assessment` starts at `7605477aeb6d09d2037e66c25a1db10d775e11bc` on `chatgpt-tutorial-v2`. This change is ready for review ahead of P10.

## Cause and fix

At widths up to 600 CSS pixels, an expanded contents sidebar hid its sibling `.app-main`. Resizing from desktop with an open assessment left the native modal inside that hidden ancestor. The dialog still made the page inert, and `useScrollLock(open)` correctly kept the body locked while the assessment was open.

The phone layout rule now keeps `.app-main` visible while it contains an open assessment dialog. Once the dialog closes, the normal phone layout rule applies. `PracticePanel.tsx` and `useScrollLock.ts` already handle dismissal, focus restoration, and scroll-lock cleanup.

## Verification

| Check | Result |
| --- | --- |
| Baseline reproduction | Both tutorial editions failed at the visibility check immediately after resizing from desktop to phone on the pre-fix build. |
| Chromium browser regression | 2 passed against the patched production build. Legacy and V2 each covered resize in both directions, touch answer and rating, focus across resize, Escape and touch dismissal, restored opener focus, scroll-lock release, topic navigation, and rating persistence after reload. |
| Targeted Vitest suites | 31 passed across 6 files. |
| Test TypeScript check | `npm run typecheck:tests` passed. |
| Production build | `npm run build` passed, including application TypeScript compilation and Vite bundling. |

Browser validation used headless Chrome with a touch-enabled context and local production assets. Safari, Firefox, and physical touch devices were outside this run.

The branch changes the responsive CSS, adds the regression spec, and adds this report. Tutorial content, application data contracts, and deployment are outside the fix scope.
