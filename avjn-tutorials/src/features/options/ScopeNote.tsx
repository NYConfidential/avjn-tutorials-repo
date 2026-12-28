import { useAppSelector } from "../../app/hooks";
import { Tag } from "../../components/Tag";
import { type FontScopeId, sameLayers } from "../settings/fontSettingsSlice";
import { OptionsHelp } from "./OptionsHelp";

/** Whether there are changes still to apply, and the tab's help. */
export function ScopeNote({ scope }: { scope: FontScopeId }) {
    const { current, applied } = useAppSelector((state) => state.fontSettings);
    const pending = !sameLayers(current, applied);

    return (
        <Tag name="ScopeNote">
            <div className="scope-note">
                <p className={`font-defaults-note${pending ? " pending" : ""}`} role="status">
                    {pending ? "You have changes that aren\u2019t applied yet." : ""}
                </p>
                <OptionsHelp scope={scope} />
            </div>
        </Tag>
    );
}
