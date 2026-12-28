import "./apiWaitPrompt.css";
import { askingToWait, keepWaiting, subscribeToWait, useStaticFiles } from "../app/data/apiWait";
import { Tag } from "./Tag";
import { useSyncExternalStore } from "react";

/** The question at the bottom of the screen while the API is late. */
export function ApiWaitPrompt() {
    const asking = useSyncExternalStore(subscribeToWait, askingToWait);

    if (!asking) {
        return null;
    }

    return (
        <Tag name="ApiWaitPrompt">
            <div className="api-wait-prompt" role="alertdialog" aria-labelledby="api-wait-text">
                <p id="api-wait-text">The API hasn&rsquo;t answered yet</p>
                <button type="button" className="button primary" onClick={keepWaiting}>
                    Keep waiting
                </button>
                <button type="button" className="button" onClick={useStaticFiles}>
                    Use static
                </button>
            </div>
        </Tag>
    );
}
