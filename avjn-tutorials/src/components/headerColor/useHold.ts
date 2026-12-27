import { type PointerEvent, useEffect, useRef, useState } from "react";

/** How long a finger rests on a control before the control takes it, and how far it may stray meanwhile. */
export const HOLD_MS = 300;
const SLOP = 10;
/** Two taps this close in time and place are a double tap. */
const DOUBLE_MS = 350;
const DOUBLE_SLOP = 30;

/**
 * Lets a swipe that starts on a drag control scroll the window: a finger or pen moves the control only after a short
 * press and hold, or moves it straight to where it taps twice. A mouse never scrolls by dragging, so with `mouse` it
 * takes the control at once.
 */
export function useHold<T extends HTMLElement>(onPick: (x: number, y: number, box: DOMRect) => void, mouse = false) {
    const ref = useRef<T>(null);
    const [holding, setHolding] = useState(false);
    const press = useRef<{ id: number; x: number; y: number; held: boolean; timer?: number } | null>(null);
    /** The last short tap, which a second one makes a double tap. */
    const tapped = useRef<{ x: number; y: number; at: number } | null>(null);
    // The timer must call the newest one, not the one from when the finger went down.
    const pick = useRef(onPick);

    useEffect(() => {
        pick.current = onPick;
    });

    useEffect(() => {
        const element = ref.current;

        // Once held, the finger drags the control, so the window must not scroll under it. Only a listener that is not
        // passive may say so.
        const keepStill = (event: TouchEvent) => {
            if (press.current?.held) {
                event.preventDefault();
            }
        };

        element?.addEventListener("touchmove", keepStill, { passive: false });
        return () => {
            element?.removeEventListener("touchmove", keepStill);
            window.clearTimeout(press.current?.timer);
        };
    }, []);

    function take(element: T, x: number, y: number) {
        if (press.current) {
            press.current.held = true;
            element.setPointerCapture(press.current.id);
            setHolding(true);
            pick.current(x, y, element.getBoundingClientRect());
        }
    }

    function end() {
        window.clearTimeout(press.current?.timer);
        press.current = null;
        setHolding(false);
    }

    return {
        ref,
        "data-holding": holding || undefined,
        onPointerDown(event: PointerEvent<T>) {
            const { pointerId: id, pointerType, clientX: x, clientY: y, currentTarget } = event;
            const atOnce = pointerType === "mouse";
            if (atOnce && !mouse) {
                return;
            }
            end();
            press.current = { id, x, y, held: false };
            if (atOnce) {
                take(currentTarget, x, y);
            } else {
                press.current.timer = window.setTimeout(() => take(currentTarget, x, y), HOLD_MS);
            }
        },
        onPointerMove(event: PointerEvent<T>) {
            const now = press.current;
            if (now?.id !== event.pointerId) {
                return;
            }
            if (now.held) {
                pick.current(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect());
            } else if (Math.hypot(event.clientX - now.x, event.clientY - now.y) > SLOP) {
                end();
            }
        },
        onPointerUp(event: PointerEvent<T>) {
            const now = press.current;
            // Lifted before it was held and without straying: a tap. A swipe that scrolled never gets here.
            if (now?.id === event.pointerId && !now.held) {
                const { clientX: x, clientY: y, timeStamp: at, currentTarget } = event;
                const last = tapped.current;
                const double = last && at - last.at < DOUBLE_MS && Math.hypot(x - last.x, y - last.y) < DOUBLE_SLOP;
                tapped.current = double ? null : { x, y, at };
                if (double) {
                    pick.current(x, y, currentTarget.getBoundingClientRect());
                }
            }
            end();
        },
        onPointerCancel: end,
        // A long press would otherwise open the browser's menu.
        onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
    };
}
