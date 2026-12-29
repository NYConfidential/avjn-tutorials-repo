import { Tag } from "../Tag";
import { ColorGroup } from "./ColorGroup";
import { ShadeSliders } from "./ShadeSliders";
import { Swatch } from "./Swatch";
import { useColorOrder } from "./useColorOrder";
import { useSortHold } from "./useSortHold";
import { useState } from "react";

export interface SwatchItem {
    /** What the kept order knows it by. */
    id: string;
    name: string;
    /** The color or the background that paints it. */
    look: string;
    /** The colors it puts in use. */
    colors: string[];
    pressed: boolean;
    onPick: () => void;
}

interface SwatchGroupProps {
    name: string;
    /** What its order is kept under. */
    orderKey?: string;
    items: SwatchItem[];
    /** The pick as it is painted, shown on top. */
    sample: string;
    /** The colors the sliders move. */
    colors: string[];
    onSlide: (colors: string[]) => void;
    /** Classes of the grid of swatches, and its name for a screen reader. */
    grid: string;
    label?: string;
    titled?: boolean;
    className?: string;
    startOpen?: boolean;
    fresh?: boolean;
}

/**
 * The one control of every group of colors and of themes: the pick on top with its Lightness and Saturation sliders,
 * then the swatches, which a press and hold moves to another place, and Reset order.
 */
export function SwatchGroup({
    name,
    orderKey = name,
    items,
    sample,
    colors,
    onSlide,
    grid,
    label = name,
    titled,
    className,
    startOpen,
    fresh,
}: SwatchGroupProps) {
    const ids = items.map((item) => item.id);
    const { order, setOrder, save, reset, changed } = useColorOrder(orderKey, ids);
    const { dragged, handlers } = useSortHold(order, setOrder, save);
    // The swatch tapped last, which stays marked while the sliders move its colors away from it.
    const [mark, setMark] = useState<{ id: string; colors: string } | null>(null);
    const now = colors.join();
    const marked = mark?.colors === now && !items.some((item) => item.pressed) ? mark.id : null;

    return (
        <Tag name="SwatchGroup">
            <ColorGroup
                name={name}
                className={className}
                picked={sample}
                startOpen={startOpen}
                fresh={fresh}
                toTop
                tools={
                    <ShadeSliders
                        colors={colors}
                        onChange={(next) => {
                            const chosen = items.find((item) => item.pressed)?.id ?? marked;
                            setMark(chosen ? { id: chosen, colors: next.join() } : null);
                            onSlide(next);
                        }}
                    />
                }
            >
                <div className={`head-themes ${grid}`} role="group" aria-label={label} {...handlers}>
                    {order.map((id) => {
                        const item = items.find((each) => each.id === id);

                        return (
                            item && (
                                <Swatch
                                    key={id}
                                    id={id}
                                    name={item.name}
                                    titled={titled}
                                    pressed={item.pressed || marked === id}
                                    dragged={dragged === id}
                                    color={item.look}
                                    onClick={() => {
                                        setMark({ id, colors: item.colors.join() });
                                        item.onPick();
                                    }}
                                />
                            )
                        );
                    })}
                </div>
                <button type="button" className="reset-button head-order" disabled={!changed} onClick={reset}>
                    Reset order
                </button>
            </ColorGroup>
        </Tag>
    );
}
