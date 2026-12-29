import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { draftRestored } from "../settings/fontSettingsSlice";
import { type OptionsDraft, takeDraft } from "./draft";
import { OptionsDialog } from "./OptionsDialog";
import { ViewerDialog } from "./ViewerDialog";
import { useEffect, useState } from "react";

// Read as this part loads, which happens once, and only after Refresh. Dropped once back, so that it isn't put back twice.
let waiting = takeDraft();

/**
 * What shows after the update bar's Refresh: Options as it was left, where it had changes waiting to be applied, and
 * otherwise the update history.
 */
export function AfterRefresh({ onClose }: { onClose: () => void }) {
    const [draft] = useState(() => waiting);
    const history = <ViewerDialog viewer="history" onClose={onClose} />;

    return draft ? <Restored draft={draft} history={history} onClose={onClose} /> : history;
}

interface RestoredProps {
    draft: OptionsDraft;
    history: React.ReactNode;
    onClose: () => void;
}

/** Puts the changes back, still waiting for Apply. */
function Restored({ draft, history, onClose }: RestoredProps) {
    const current = useAppSelector((state) => state.fontSettings.current);
    const dispatch = useAppDispatch();

    useEffect(() => {
        if (waiting) {
            waiting = null;
            // A setting that is new in this version keeps the value it has.
            const base = { ...current.base, ...draft.current.base };
            dispatch(draftRestored({ ...current, ...draft.current, base }));
        }
    }, [current, dispatch, draft]);

    return draft.open ? <OptionsDialog open onClose={onClose} start={draft} /> : history;
}
