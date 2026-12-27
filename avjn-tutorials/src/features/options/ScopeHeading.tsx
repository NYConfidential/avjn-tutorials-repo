import { Description } from "../../components/Description";
import { type FontScopeId } from "../settings/fontSettingsSlice";
import { SCOPE_LABELS } from "./optionsTabs";

export function ScopeHeading({ scope }: { scope: FontScopeId }) {
    const labels = SCOPE_LABELS[scope];
    return (
        <>
            <h4 className="font-group-heading">{labels.heading}</h4>
            <Description name={`About ${labels.heading.toLowerCase()}`}>
                <p className="field-note">{labels.hint}</p>
            </Description>
        </>
    );
}
