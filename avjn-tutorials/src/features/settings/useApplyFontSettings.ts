import { useAppSelector } from "../../app/hooks";
import { PHONE_QUERY } from "../../app/screen";
import { setSpeechRate, setSpeechVoice } from "../narration/speech";
import { findFont, type FontOption, resolveWeight, strongWeight } from "./fonts";
import {
    effectiveBadgeSize,
    effectiveGroups,
    effectiveHeaderSize,
    effectiveHeaderWeight,
    effectiveItemSize,
    effectiveItemWeight,
    effectiveRowSpacing,
    effectiveSpeechRate,
    effectiveWidth,
    type FontGroupSettings,
    fontsFor,
    HEADER_LEVELS,
} from "./fontSettingsSlice";
import { applyTheme } from "./theme";
import { useEffect, useMemo } from "react";

/** Sets a weight variable and its matching outline variable, which is non-zero only for a simulated weight. */
function setWeight(style: CSSStyleDeclaration, name: string, font: FontOption, weight: number) {
    const resolved = resolveWeight(font, weight);
    style.setProperty(`--weight-${name}`, String(resolved.weight));
    style.setProperty(`--stroke-${name}`, resolved.stroke);
}

function apply(style: CSSStyleDeclaration, prefix: string, font: FontOption, group: FontGroupSettings, zoomed: number) {
    style.setProperty(`--${prefix}-font`, font.stack);
    style.setProperty(`--${prefix}-scale`, String(group.scale / zoomed));
    setWeight(style, `${prefix}-body`, font, group.weight);
    setWeight(style, `${prefix}-strong`, font, strongWeight(group.weight));
}

/**
 * Writes the font settings to CSS variables on <html>, which index.css and App.css read. Each part's values are
 * resolved first, so a part that follows the Application gets the Application values. The content settings fill the
 * page-wide variables; the contents menu, the code boxes and the app's own controls (header and Options window)
 * switch to their own ones in App.css. Each weight comes with a --stroke-* outline that simulates weights the font
 * does not have.
 */
export function useApplyFontSettings() {
    const layers = useAppSelector((state) => state.fontSettings.current);
    const { app, menu, code, content } = useMemo(() => effectiveGroups(layers), [layers]);
    const theme = layers.theme;
    const contentWidth = effectiveWidth(layers);
    const fitScreen = layers.fitScreen;
    const codeLines = layers.codeLines;

    const speechRate = effectiveSpeechRate(layers);

    useEffect(() => applyTheme(theme), [theme]);

    const { density, densityScale } = layers;

    const { borders, emphasis } = layers;

    // Unset, each line keeps the width the style sheets give it; lines.ts is loaded only once one is moved.
    useEffect(() => {
        const style = document.documentElement.style;
        const line = borders === 1 ? null : borders;
        for (const [name, value] of [
            ["--line", line === null ? null : `${line}px`],
            ["--grow", line === null ? null : `${2 * (line - 1)}px`],
            ["--emphasis", emphasis === null ? null : `${emphasis}px`],
        ] as const) {
            if (value === null) {
                style.removeProperty(name);
            } else {
                style.setProperty(name, value);
            }
        }
        if (line !== null || emphasis !== null) {
            void import("./lines").then(({ drawLines }) => drawLines());
        }
    }, [borders, emphasis]);

    // Automatic is the stylesheets as they are, so the other two are loaded only once chosen.
    useEffect(() => {
        document.documentElement.dataset.density = density;
        document.documentElement.style.setProperty("--density", String(densityScale / 100));
        if (density !== "auto") {
            void import("./density.css");
        }
    }, [density, densityScale]);

    const { headColor, backColor, headDark, backDark } = layers;

    useEffect(() => {
        // Out of the box there is nothing to draw, so the palette isn't even loaded.
        const untouched = !headColor && !backColor && headDark === "auto" && backDark === "auto";
        if (untouched && !document.documentElement.hasAttribute("data-theme-color")) {
            return;
        }
        let stale = false;
        void import("./themePalette").then(({ paintTheme }) => !stale && paintTheme(headColor, backColor, headDark, backDark));
        return () => {
            stale = true;
        };
    }, [headColor, backColor, headDark, backDark]);

    useEffect(() => setSpeechRate(speechRate), [speechRate]);

    const speechVoice = layers.speechVoice;

    useEffect(() => setSpeechVoice(speechVoice), [speechVoice]);

    useEffect(() => {
        const style = document.documentElement.style;
        const contentFont = findFont(fontsFor("content"), content.font);
        const codeFont = findFont(fontsFor("code"), code.font);

        // The Application size zooms the whole page (bars, badges, buttons and spacing with the text), so each part's
        // own size is set relative to it and its text ends up the size its slider says. A phone has no width to spare,
        // so there the page only ever shrinks; above 100% the text alone grows.
        const zoom = window.matchMedia?.(PHONE_QUERY).matches ? Math.min(app.scale, 100) : app.scale;
        style.zoom = String(zoom / 100);
        style.setProperty("--ui-zoom", style.zoom);
        // The whole Application size, for the Options window, which cancels the zoom. On a phone over 100% it isn't in it.
        style.setProperty("--app-text", String(app.scale / 100));

        style.setProperty("--sans", contentFont.stack);
        style.setProperty("--heading", contentFont.stack);
        style.setProperty("--font-scale", String(content.scale / zoom));
        setWeight(style, "body", contentFont, content.weight);
        setWeight(style, "strong", contentFont, strongWeight(content.weight));

        style.setProperty("--mono", codeFont.stack);
        style.setProperty("--code-scale", String(code.scale / zoom));
        setWeight(style, "code", codeFont, code.weight);

        apply(style, "menu", findFont(fontsFor("menu"), menu.font), menu, zoom);
        style.setProperty("--content-width", String(contentWidth / 100));
        // App.css narrows the margins round the lesson by this attribute.
        document.documentElement.toggleAttribute("data-fit-screen", fitScreen);
        // --head-1 is the module headers' size, down to --head-5 for subsections and --head-6 for the block headings;
        // App.css picks one for each header.
        // Added above and below each row of the contents menu; each 10% is a pixel.
        style.setProperty("--row-space", `${(effectiveRowSpacing(layers) - 100) / 10}px`);
        // --item-1 to --item-5 size each level's rows in the contents menu in the same way; levelMenu.css reads them.
        HEADER_LEVELS.forEach((level, index) => {
            style.setProperty(`--head-${index + 1}`, String(effectiveHeaderSize(layers, level) / 100));
            style.setProperty(`--item-${index + 1}`, String(effectiveItemSize(layers, level) / 100));
            style.setProperty(`--head-badge-${index + 1}`, String(effectiveBadgeSize(layers, "headerSizes", level) / 100));
            style.setProperty(`--item-badge-${index + 1}`, String(effectiveBadgeSize(layers, "itemSizes", level) / 100));
            setWeight(style, `head-${index + 1}`, contentFont, effectiveHeaderWeight(layers, level));
            const menuFont = findFont(fontsFor("menu"), menu.font);
            setWeight(style, `item-${index + 1}`, menuFont, effectiveItemWeight(layers, level));
        });
        apply(style, "app", findFont(fontsFor("app"), app.font), app, zoom);
        // App.css wraps or scrolls long code lines by this attribute.
        document.documentElement.dataset.codeLines = codeLines;
        // App.css shows end-of-line comments beside the code or on the line below by this one.
    }, [menu, code, content, app, contentWidth, fitScreen, layers, codeLines]);
}
