import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Tag } from "../../components/Tag";
import { API_WAIT_MAX, API_WAIT_MIN, apiWaitChanged } from "../settings/fontSettingsSlice";
import { CustomMark } from "./CustomMark";
import { useId, useState } from "react";

/** How long to wait for the API, typed in seconds. Only the Application tab has it: it is for the whole app. */
export function ApiWaitField() {
    const dispatch = useAppDispatch();
    const wait = useAppSelector((state) => state.fontSettings.current.apiWait);
    const usual = useAppSelector((state) => state.fontSettings.current.base.apiWait);
    /** What is in the box while it is being typed in, which may not be a usable number yet. */
    const [typed, setTyped] = useState<string | null>(null);
    const id = useId();

    function type(text: string) {
        setTyped(text);
        const value = Number(text);

        if (Number.isInteger(value) && value >= API_WAIT_MIN && value <= API_WAIT_MAX) {
            dispatch(apiWaitChanged(value));
        }
    }

    // A number past the limits becomes the nearest one; an emptied box goes back to what it held.
    function leave() {
        if (typed) {
            dispatch(apiWaitChanged(Number(typed)));
        }

        setTyped(null);
    }

    return (
        <Tag name="ApiWaitField">
            <div className="field">
                <div className="field-label-row api-wait-row">
                    <label htmlFor={id}>Wait for API</label>
                    <span className="api-wait-input">
                        <input
                            id={id}
                            type="number"
                            inputMode="numeric"
                            min={API_WAIT_MIN}
                            max={API_WAIT_MAX}
                            value={typed ?? wait}
                            onChange={(e) => type(e.target.value)}
                            onBlur={leave}
                        />{" "}
                        seconds
                    </span>
                    {wait !== usual && <CustomMark />}
                </div>
            </div>
        </Tag>
    );
}
