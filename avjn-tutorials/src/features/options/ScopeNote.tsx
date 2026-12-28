import { useAppSelector } from "../../app/hooks";
import { Tag } from "../../components/Tag";
import { sameLayers } from "../settings/fontSettingsSlice";

/** Whether there are changes still to apply. */
export function ScopeNote() {
    const { current, applied } = useAppSelector((state) => state.fontSettings);
    const pending = !sameLayers(current, applied);

    return (
        <Tag name="ScopeNote">
            <div className="scope-note">
                <p className={`font-defaults-note${pending ? " pending" : ""}`} role="status">
                    {pending ? "You have changes that aren\u2019t applied yet." : ""}
                </p>
            </div>
        </Tag>
    );
}
