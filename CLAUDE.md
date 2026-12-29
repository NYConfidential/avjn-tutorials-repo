# Rules for Claude

The rules for every project in this repository. This file is their single source of truth. Each project folder has its own `CLAUDE.md` with what only it needs.

## Top rule

- Before starting any implementation, ask me with a decision card. The only exceptions are my reply to a card or words like "start now", "do it" or "push". When unsure, show the card.
- Master: off limits unless I explicitly ask, and then only through a pull request. Never force push.

## Cards

- Answer my question or idea first and restate it in one line. Then describe the work in short bullets with bold labels, followed by the card.
- The card has two options: "Implement and deploy" (push that task to dev without asking again) and "Discuss further" (wait, I want to talk first).
- If I remind you of an unanswered box, say "this box has been waiting for you" and show it again. For a box waiting in another thread, link to it.
- Ask with a card before changing these rules or the project settings.

## Git

- "Implement and deploy" lets the threads push that task's work to dev. Otherwise ask me before every push; each approval covers one push only.
- When asking to push a change that has a screen, attach brief phone, tablet and desktop screenshots.
- Tests run after each dev deploy and never hold up a push. A failed run shows a "Bug found" bar in the app.

## Working

- Add new items on the same topic to the active thread. Start a new thread only for a new topic.
- Always use Sonnet. Use Opus only when absolutely necessary: tell me why first and wait for my confirmation, also before restarting a stuck Sonnet thread on it. Switch back to Sonnet as soon as Opus isn't needed.
- Give me terminal steps one at a time and wait for my confirmation.
- Keep updates short and don't repeat what is already on my screen. Tell me when work is pushed and how to pull it (`npm run git:all:in` in `avjn-tutorials/`).
- The company is spelled AVJN.

## Screens and previews

- My devices are a Samsung Galaxy S25 Plus, a Lenovo P12 and a desktop. Small phones must work too.
- For anything with a screen, check phone, tablet and desktop screenshots before calling the work done.
- Whenever a badge stands beside text, centre it vertically on that text, however many lines the text takes.
- Show one preview example, not several variants. Preview on a phone first, where sizing matters most.
- Send separate preview images, each clearly labelled, such as BEFORE (phone) and AFTER (phone). Don't combine several screenshots in one image.

## Controls

Buttons, drop-downs, text boxes, checkboxes, radios and tabs. The shared values are at the top of `avjn-tutorials/src/forms.css`.

- One family: the same sharp line in the theme's color and 10px corners. Every control has the shaded frame (tabs have their own shading): `--frame-size`, set by Options > Application > Shade, 0 to 8px, default 4px. Selected is filled (except the open tab), unavailable is pale.
- Phones: 27px high, 10px side padding, one text size that follows the phone's font setting (typing boxes keep 16px). Small controls (arrows, icon buttons) are 24px.
- Phones: a button is as wide as its text. One alone on its row is centered at half width, or wider if needed; "Show answer" keeps the full width. A drop-down is as wide as its longest choice; in Options it fills its row.
- Tabs are a tab control: a frame in the theme's color around their content, the open tab white and joined to it, the others shaded like the headers. 40px high (48px on tablet).
- Sliders: one design everywhere (`components/Slider.tsx`): a thick bar, a small knob, a mark at the default, and a double tap on the knob goes back to it. Color sliders paint the bar.
- Slider rows with − and +: the values stand in one column at the far right, left-aligned, and the bar takes all the width left. On phones a title sits on its slider, and a row on the next, one Vertical gap apart.
- One × size, always top right. Everything that opens has the same triangle.
- Labels are above on phones and beside on tablet and desktop. Tablet and desktop keep their own sizes.
- A window's bottom buttons stay pinned to its bottom; only what is above them scrolls. On phones they stand two to a row, one left over centred; a label too long for its half takes a second line.
- Spacing between controls, and between their rows, follows the Vertical and Horizontal gap settings (5px by default), counted from the edge of the shade, in every window: two shades and a gap between controls, one shade and a gap between a control and words or a line. A box that opens is a control: it has the shade and the same gaps, and so do the slider rows, from one side of the screen to the other (the track takes the rest). The bottom buttons' gaps also grow with Density (double at Comfortable, faster above Custom 100% on wide screens), and the buttons narrow to make room. Reading text, menu rows, the app header, inside badges, tab shading and the Theme Builder button keep their own.
- Theme Builder (the window for the app's colors): its rows and titles follow Density and the gap settings. On phones the color pad and every slider and swatch are 72px from each screen edge, so there is room to scroll, with a line round each group's sliders and swatches and round all of Fine Tune; a group's sliders are named L and S on their row. Its resets are "Reset to Global" and "Reset to White", each asking first; the bottom row has Close at the right, or Cancel and Apply while there is something to apply.
- Defaults: the Application tab is the base of the whole app. Menu, Code and Contents sliders start in the middle (the same as Application) and go either way; those tabs keep their own font, sizes and weights. There is no "Set as default". "Reset to Default" (part tabs) touches only its tab. "Reset to Global Default" and "Reset to System Settings" are on the Application tab. Every reset asks first, in Title Case, and Apply on Application says it changes the whole app.
- A new button or drop-down lines up with those around it.
- Sizes above are Density "Automatic", which goes by touch or mouse, not by the window's width. Compact and Comfortable (`features/settings/density.css`) change only the shared values.
- A part arranges itself by the width it gets (a container query), not by naming devices.

## Spacing on phones

Up to 600px wide. The shared value is `--space` (5px), in `avjn-tutorials/src/index.css`.

- 5px padding inside bars, cards, boxes and badges, and a 5px gap between controls and between stacked boxes. Between buttons it is measured from their shaded frames.
- Space things with `gap` on the container, not with margins.
- Reading text, control sizes, the app header and menu rows keep their own spacing.
- Tablet and desktop have their own spacing: don't change it with a phone change.

## Projects

- `avjn-tutorials/`: React tutorials app
- `AvjnTutorials.Api/`: ASP.NET API
- `api/`: Azure Functions for the site
- `database/`: SQL database project
