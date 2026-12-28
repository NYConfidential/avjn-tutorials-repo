import { ApiWaitPrompt } from "./ApiWaitPrompt";
import { createRoot } from "react-dom/client";

/** In a root of its own, so that every screen has it without the first one carrying it. */
export function addApiWaitPrompt() {
    createRoot(document.body.appendChild(document.createElement("div"))).render(<ApiWaitPrompt />);
}
