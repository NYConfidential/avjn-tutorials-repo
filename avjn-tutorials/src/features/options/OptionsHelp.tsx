import { useAppSelector } from "../../app/hooks";
import { Tag } from "../../components/Tag";
import { findFont } from "../settings/fonts";
import {
    CODE_COMMENTS,
    CODE_FALLBACK_FONT,
    CODE_LINES,
    codeFontFromApp,
    FONT_GROUP_IDS,
    type FontScopeId,
    fontsFor,
} from "../settings/fontSettingsSlice";
import { CODE_COMMENTS_LABELS, CODE_LINES_LABELS } from "./labels";
import { listNames, ownNames, SCOPE_LABELS } from "./optionsTabs";
import { Fragment, type ReactNode, useId, useState } from "react";

/** One line of a tab's help: a setting's name as it is on screen, and what it does. */
type Entry = [name: string, text: ReactNode];

/** Which parts have settings of their own, and which follow the Application's. */
function useFollowers(): ReactNode {
    const layers = useAppSelector((state) => state.fontSettings.current);

    return (
        <ul>
            {FONT_GROUP_IDS.map((group) => {
                const own = ownNames(layers, group);

                return (
                    <li key={group}>
                        <strong>{SCOPE_LABELS[group].tab}</strong>{" "}
                        {own.length === 0 ? "follows all settings." : `has its own ${listNames(own)}.`}
                    </li>
                );
            })}
        </ul>
    );
}

/** Which font code really uses, while the Code tab has none of its own. */
function useCodeFontNote(): string {
    const own = useAppSelector((state) => state.fontSettings.current.code.font);
    const app = useAppSelector((state) => state.fontSettings.current.app.font);

    if (own !== undefined) {
        return "";
    }

    const appFont = findFont(fontsFor("app"), app).label;

    return codeFontFromApp(app) === CODE_FALLBACK_FONT
        ? ` Application uses ${appFont}, which isn't monospace, so code uses ${findFont(fontsFor("code"), CODE_FALLBACK_FONT).label}. Font size and weight follow Application as usual.`
        : ` Application uses ${appFont}, which is monospace, so code uses it too.`;
}

function choices<T extends string>(values: readonly T[], labels: Record<T, { label: string; hint: string }>) {
    return (
        <ul>
            {values.map((value) => (
                <li key={value}>
                    <strong>{labels[value].label}:</strong> {labels[value].hint}
                </li>
            ))}
        </ul>
    );
}

function useEntries(scope: FontScopeId): Entry[] {
    const followers = useFollowers();
    const fontNote = useCodeFontNote();
    const codeWidth = useAppSelector((state) => state.fontSettings.current.codeWidth);

    const font: Entry = ["Font", "The typeface. \u201cSame as default\u201d goes back to your saved font."];
    const apply: Entry = ["Apply", "Keeps your changes. Until then you only see them as a preview."];

    const cancel: Entry = [
        "Cancel",
        "Takes back the changes on this tab that you haven\u2019t applied. If this tab has none, it takes back those on the other tabs.",
    ];

    const setDefault: Entry = [
        "Set as default",
        "Saves this tab as your own starting point, and its sliders then read 100%. The mark on a slider is its default: tap the knob twice to go back to it.",
    ];

    // The buttons the Menu, Code and Contents tabs share.
    const buttons: Entry[] = [
        apply,
        cancel,
        setDefault,
        ["Reset to defaults", "Goes back to that starting point."],
        ["Reset to app default", "Makes the whole tab follow the Application tab again."],
    ];

    const follows: Entry = ["Application tab", "Anything you haven\u2019t changed here follows it."];

    switch (scope) {
        case "app":
            return [
                ["Wait for API", "How long to wait for the API to answer, in seconds: 60 unless you change it."],
                [
                    "Narration",
                    "On shows the Play buttons that read a lesson aloud. It is off unless you turn it on; turning it off also stops the reading.",
                ],
                ["Font", "The base typeface for the whole app, the header and this window too."],
                [
                    "Text",
                    <Fragment key="text">
                        The base font size and weight. Menu, Code and Contents build on these: a size or weight you change there
                        is kept as a difference, so it moves with these.
                        {followers}
                    </Fragment>,
                ],
                ["Show examples", "Shows or hides every example in all tutorials. Each one still opens and hides on its own."],
                ["Show exercises", "The same for every exercise."],
                [
                    "Voice",
                    "A voice on this device, used from the next sentence read. The button beside it plays a sample. The tutorials are in English, so a voice for another language may sound odd.",
                ],
                ["Narration speed", "The speed of the voice behind the Play button, from the next sentence it reads."],
                [
                    "Voice language",
                    "Narrows the list of voices to one language. Refresh voices asks the browser for its voices again.",
                ],
                [
                    "Borders",
                    "How thick the lines round buttons, boxes and cards are, from 0 to 5 pixels; controls grow with them, so the room inside stays.",
                ],
                [
                    "Emphasis",
                    "How thick the colored accent lines are, such as the top edge of a box that opens and the lines round the tabs of this window. From 0 to 4 pixels; 2 is the default.",
                ],
                [
                    "Shade",
                    "How wide the shaded frame round every control is, from 0, none, to 8 pixels; 4 is the default. The gaps below are measured from its edge.",
                ],
                [
                    "Vertical gap",
                    "The room above and below neighbouring headers, boxes and controls, from 0 to 20 pixels; 5 is the default. Reading text, code, menu rows and the app header keep their own spacing.",
                ],
                ["Horizontal gap", "The same between things that stand side by side. A row can still spread them wider."],
                [
                    "Density",
                    "How tight buttons, boxes and menu rows are. Automatic sizes them for a finger on a touch screen and for a mouse elsewhere. Compact makes them smaller, Comfortable bigger. Custom shows a slider from 20% to 200%, where 100% is Automatic\u2019s size. It grows or shrinks everything on the screen, text, badges and this window included, as you move it; only the slider\u2019s own row keeps its size. The text sliders still work on top of it. Cancel, or choosing Automatic, sets it back; Automatic also returns the slider to 100%.",
                ],
                ["Theme", "Light, dark, or the same as your device."],
                ["Theme color", "The color of the headings and buttons."],
                ["Instructions", "The rules Claude follows for this app."],
                ["Update history", "What changed in the app, newest first."],
                ["Share app", "Sends the app\u2019s address."],
                [
                    "Reset to system default",
                    "Puts every setting on every tab back to follow this device. It asks first. Set as default then saves your own starting point for the whole app.",
                ],
                apply,
                cancel,
                ["Set as default", "Makes this tab\u2019s settings the starting point for every tab, shown as 100%."],
                ["Reset to defaults", "Shows your defaults on every tab, with your G theme if you marked one. Apply keeps them."],
            ];
        case "menu":
            return [
                ["Font", "The typeface of the menu. \u201cSame as default\u201d goes back to your saved font."],
                ["Row spacing", "The space between menu rows. Text and badges keep their size."],
                [
                    "Title size, badge size and weight",
                    "Set separately for modules, lessons, topics, sections and subsections. The Quizzes and Interview Questions badges follow the section\u2019s.",
                ],
                follows,
                ...buttons,
            ];
        case "code":
            return [
                [
                    "Font",
                    <Fragment key="text">
                        The typeface of code, monospace only. {"\u201c"}Same as default{"\u201d"} goes back to your saved font.
                        {fontNote}
                    </Fragment>,
                ],
                ["Code text", "The size and weight of code."],
                [
                    "Long lines",
                    <Fragment key="text">
                        What a line too long for its box does.{choices(CODE_LINES, CODE_LINES_LABELS)}
                    </Fragment>,
                ],
                [
                    "Format code for",
                    `Lays out the C# examples, as CSharpier would, for lines of at most ${codeWidth} characters: a smaller width breaks long statements over more lines, a larger one keeps more on each line.`,
                ],
                [
                    "Output comments",
                    <Fragment key="text">
                        Where the comment that shows what a line prints, such as <code>// Output 1: Hello</code>, goes. A comment
                        that explains the code is always on its own line above it.
                        {choices(CODE_COMMENTS, CODE_COMMENTS_LABELS)}
                    </Fragment>,
                ],
                [
                    "Full screen button on examples and exercises",
                    "Opens the example and its output, or the exercise, over the whole screen, which suits a phone held sideways. Back, Escape or the \u00d7 button close it.",
                ],
                follows,
                ...buttons,
            ];
        case "content":
            return [
                font,
                ["Lesson text", "The size and weight of the lesson\u2019s text."],
                [
                    "Headers",
                    "A title size, badge size and weight for each level of header on the lesson pages, without changing the text. They keep the same font, and grow and shrink with the Application font size, not the content\u2019s. Block headings are the small ones over an example, an exercise, sources, type definitions, pitfalls and each question.",
                ],
                [
                    "Width",
                    "How much of the room for the lesson its text, code boxes and quizzes take. Above 100% the page scrolls sideways.",
                ],
                ["Fit to screen", "Fills the screen, with only a small margin at the edges."],
                follows,
                ...buttons,
            ];
    }
}

/** A tab's heading, with a Help button at its right that opens what each thing on the tab does. */
export function OptionsHelp({ scope }: { scope: FontScopeId }) {
    const entries = useEntries(scope);
    const [open, setOpen] = useState(false);
    const id = useId();

    return (
        <Tag name="OptionsHelp">
            <>
                <div className="options-head">
                    <h4 className="font-group-heading">{SCOPE_LABELS[scope].heading}</h4>
                    <button
                        type="button"
                        className="reset-button options-help-button"
                        aria-expanded={open}
                        aria-controls={open ? id : undefined}
                        onClick={() => setOpen(!open)}
                    >
                        <span className="help-chevron" aria-hidden="true" />
                        Help
                    </button>
                </div>
                {open && (
                    <div id={id} className="description options-help">
                        <div className="description-text">
                            <ul>
                                {entries.map(([name, text]) => (
                                    <li key={name}>
                                        <strong>{name}:</strong> {text}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
            </>
        </Tag>
    );
}
