import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Description } from "../../components/Description";
import { Tag } from "../../components/Tag";
import { findFont } from "../settings/fonts";
import {
    CODE_FALLBACK_FONT,
    codeFontFromApp,
    fontChanged,
    type FontGroupId,
    fontsFor,
    resolveGroup,
    scaleChanged,
    weightChanged,
} from "../settings/fontSettingsSlice";
import { CodeCommentsField, CodeFullScreenField, CodeLinesField, CodeWidthField } from "./CodeFields";
import { ContentWidthField } from "./ContentWidthField";
import { FontFields } from "./FontFields";
import { HeaderSizeFields, ItemSizeFields } from "./LevelSizeFields";
import { MenuPreview } from "./MenuPreview";
import { listNames, ownNames } from "./optionsTabs";
import { ScopeHeading } from "./ScopeHeading";

export function GroupFields({ group }: { group: FontGroupId }) {
    const dispatch = useAppDispatch();
    const layers = useAppSelector((state) => state.fontSettings.current);
    const own = layers[group];
    const values = resolveGroup(layers, group);
    const custom = ownNames(layers, group);
    const appFont = findFont(fontsFor("app"), layers.app.font);

    let fontNote: string | undefined;
    if (group === "code" && own.font === undefined) {
        fontNote =
            codeFontFromApp(layers.app.font) === CODE_FALLBACK_FONT
                ? `Application uses ${appFont.label}, which isn't monospace, so code uses ${findFont(fontsFor("code"), CODE_FALLBACK_FONT).label}. Font size and weight follow Application as usual.`
                : `Application uses ${appFont.label}, which is monospace, so code uses it too.`;
    }

    return (
        <Tag name="GroupFields">
            <>
                {/* First, so that the whole sample is in view as soon as the tab opens. */}
                {group === "menu" && <MenuPreview />}
                <ScopeHeading scope={group} />
                <Description name="About following Application">
                    <p className="field-note">
                        {custom.length === 0
                            ? "Follows the Application settings."
                            : `Own ${listNames(custom)}; the rest follows Application. Reset to app default, below, makes this tab follow Application again.`}
                    </p>
                </Description>
                <FontFields
                    scope={group}
                    values={values}
                    fontNote={fontNote}
                    onFont={(value) => dispatch(fontChanged({ scope: group, value }))}
                    onScale={(value) => dispatch(scaleChanged({ scope: group, value }))}
                    onWeight={(value) => dispatch(weightChanged({ scope: group, value }))}
                />
                {group === "menu" && <ItemSizeFields />}
                {group === "content" && <HeaderSizeFields />}
                {group === "content" && <ContentWidthField />}
                {group === "code" && <CodeLinesField />}
                {group === "code" && <CodeWidthField />}
                {group === "code" && <CodeCommentsField />}
                {group === "code" && <CodeFullScreenField />}
            </>
        </Tag>
    );
}
