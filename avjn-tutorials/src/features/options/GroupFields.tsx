import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Tag } from "../../components/Tag";
import { fontChanged, type FontGroupId, resolveGroup, scaleChanged, weightChanged } from "../settings/fontSettingsSlice";
import { CodeCommentsField, CodeFullScreenField, CodeLinesField, CodeWidthField } from "./CodeFields";
import { ContentWidthField } from "./ContentWidthField";
import { FontFields } from "./FontFields";
import { HeaderSizeFields, ItemSizeFields } from "./LevelSizeFields";
import { MenuPreview } from "./MenuPreview";
import { ScopeHeading } from "./ScopeHeading";

export function GroupFields({ group }: { group: FontGroupId }) {
    const dispatch = useAppDispatch();
    const layers = useAppSelector((state) => state.fontSettings.current);
    const values = resolveGroup(layers, group);

    return (
        <Tag name="GroupFields">
            <>
                <ScopeHeading scope={group} />
                {/* Above the settings, so that the whole sample is in view as soon as the tab opens. */}
                {group === "menu" && <MenuPreview />}
                <FontFields
                    scope={group}
                    values={values}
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
