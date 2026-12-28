import { useEffect } from "react";

let held = 0;

/** Keeps the page behind a window from scrolling while it is open. */
export function useScrollLock(locked: boolean) {
    useEffect(() => {
        if (!locked) {
            return;
        }

        held += 1;
        document.documentElement.setAttribute("data-scroll-locked", "");

        return () => {
            held -= 1;

            if (!held) {
                document.documentElement.removeAttribute("data-scroll-locked");
            }
        };
    }, [locked]);
}
