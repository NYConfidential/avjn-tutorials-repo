import { useAppSelector } from "../../app/hooks";
import { Description } from "../../components/Description";
import { Tag } from "../../components/Tag";
import { sameLayers } from "../settings/fontSettingsSlice";

/** Says what the bottom buttons do, and whether there are changes still to apply. */
export function ScopeNote() {
    const { current, applied } = useAppSelector((state) => state.fontSettings);
    const pending = !sameLayers(current, applied);

    return (
        <Tag name="ScopeNote">
            <div className="scope-note">
                <p className={`font-defaults-note${pending ? " pending" : ""}`} role="status">
                    {pending ? "You have changes that aren\u2019t applied yet." : ""}
                </p>
                <Description name="About Apply and defaults">
                    <p className="field-note">
                        Every change shows right away, and Apply keeps it. Set as default makes this tab&rsquo;s settings your
                        starting point, shown as 100%. On the Application tab it is the starting point for every tab; on another
                        tab it is that tab&rsquo;s own. Reset to defaults goes back to it, and Reset to app default goes back to
                        the Application&rsquo;s. Reset to system default goes back to the device&rsquo;s.
                    </p>
                </Description>
            </div>
        </Tag>
    );
}
