import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Tag } from "../../components/Tag";
import { narrationChanged } from "../settings/fontSettingsSlice";
import { CustomMark } from "./CustomMark";
import { useId } from "react";

/** Whether lessons have Play buttons that read them aloud. Only the Application tab has it: it is for the whole app. */
export function NarrationField() {
    const dispatch = useAppDispatch();
    const on = useAppSelector((state) => state.fontSettings.current.narration);
    const usual = useAppSelector((state) => state.fontSettings.current.base.narration);
    const id = useId();

    return (
        <Tag name="NarrationField">
            <div className="field">
                <div className="field-label-row narration-row">
                    <label htmlFor={id}>Narration</label>
                    <label className="choice">
                        <input
                            id={id}
                            type="checkbox"
                            checked={on}
                            onChange={(e) => dispatch(narrationChanged(e.target.checked))}
                        />
                        <span aria-hidden="true">{on ? "On" : "Off"}</span>
                    </label>
                    {on !== usual && <CustomMark />}
                </div>
            </div>
        </Tag>
    );
}
