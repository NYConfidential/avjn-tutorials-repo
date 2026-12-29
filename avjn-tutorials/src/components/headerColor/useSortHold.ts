import { type MouseEvent, type PointerEvent, useEffect, useRef, useState } from "react";

/** How long a finger rests on a swatch before it can be moved. */
export const HOLD_MS = 300;
/** How far a finger may stray while it rests, before the touch counts as a swipe. */
const SLOP = 10;

interface Press {
    id: number;
    x: number;
    y: number;
    color: string;
    order: string[];
    held: boolean;
    timer?: number;
}

/**
 * Press and hold on a swatch, then drag it to another place among its neighbors, which close up around it. Until it is
 * held, a swipe scrolls the window as usual; once held, the window stays still.
 */
export function useSortHold(order: string[], onOrder: (next: string[]) => void, onDrop: (next: string[]) => void) {
    const ref = useRef<HTMLDivElement>(null);
    const press = useRef<Press | null>(null);
    /** Set by a drop, whose click must not pick the color. */
    const dropped = useRef(false);
    const [dragged, setDragged] = useState<string | null>(null);

    useEffect(() => {
        const element = ref.current;

        // Only a listener that is not passive may stop the scrolling, and it must be there before the finger is.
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

    function end() {
        const now = press.current;
        window.clearTimeout(now?.timer);
        press.current = null;
        setDragged(null);

        if (now?.held) {
            dropped.current = true;
            window.setTimeout(() => (dropped.current = false));
            onDrop(now.order);
        }
    }

    const swatchAt = (target: Element | null) => target?.closest<HTMLElement>("[data-item]")?.dataset.item;

    return {
        dragged,
        handlers: {
            ref,
            onPointerDown(event: PointerEvent<HTMLDivElement>) {
                const color = swatchAt(event.target as Element);
                end();
                dropped.current = false;

                if (!color || event.button > 0) {
                    return;
                }

                const { pointerId: id, clientX: x, clientY: y, currentTarget } = event;

                press.current = { id, x, y, color, order, held: false };
                press.current.timer = window.setTimeout(() => {
                    if (press.current) {
                        press.current.held = true;
                        currentTarget.setPointerCapture(id);
                        setDragged(color);
                    }
                }, HOLD_MS);
            },
            onPointerMove(event: PointerEvent<HTMLDivElement>) {
                const now = press.current;

                if (now?.id !== event.pointerId) {
                    return;
                }

                if (!now.held) {
                    if (Math.hypot(event.clientX - now.x, event.clientY - now.y) > SLOP) {
                        end();
                    }
                    return;
                }

                const under = document.elementFromPoint(event.clientX, event.clientY);
                const over = event.currentTarget.contains(under) ? swatchAt(under) : undefined;

                if (over && over !== now.color) {
                    const next = now.order.filter((each) => each !== now.color);
                    next.splice(now.order.indexOf(over), 0, now.color);
                    now.order = next;
                    onOrder(next);
                }
            },
            onPointerUp: end,
            onPointerCancel: end,
            onClickCapture(event: MouseEvent) {
                if (dropped.current) {
                    event.stopPropagation();
                }
            },
            // A long press would otherwise open the browser's menu.
            onContextMenu: (event: MouseEvent) => event.preventDefault(),
        },
    };
}
