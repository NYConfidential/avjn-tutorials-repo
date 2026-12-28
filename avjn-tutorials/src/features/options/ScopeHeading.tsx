import { type FontScopeId } from "../settings/fontSettingsSlice";
import { SCOPE_LABELS } from "./optionsTabs";

export function ScopeHeading({ scope }: { scope: FontScopeId }) {
    return <h4 className="font-group-heading">{SCOPE_LABELS[scope].heading}</h4>;
}
