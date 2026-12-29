import { Tag } from "../Tag";
import { ColorGroup } from "./ColorGroup";
import { HoldSlider } from "./HoldSlider";
import { Swatch } from "./Swatch";
import { fromNumbers, toNumbers } from "./themes";
import { useColorOrder } from "./useColorOrder";
import { useSortHold } from "./useSortHold";
import { type CSSProperties, useState } from "react";

interface ColorChoicesProps {
    name: string;
    colors: string[];
    /** The color being set. */
    current: string;
    onPick: (color: string) => void;
}

/**
 * A family of base colors: the color being set and a slider that makes it lighter or darker, held on top, then the
 * swatches in an order that can be changed by dragging.
 */
export function ColorChoices({ name, colors, current, onPick }: ColorChoicesProps) {
    const { order, setOrder, save, reset, changed } = useColorOrder(name, colors);
    const { dragged, handlers } = useSortHold(order, setOrder, save);

    return (
        <Tag name="ColorChoices">
            <ColorGroup
                name={name}
                picked={current}
                startOpen={colors.includes(current)}
                toTop
                tools={
                    <div className="head-shade">
                        <ShadeSlider value={current} onChange={onPick} />
                        <button type="button" className="reset-button" disabled={!changed} onClick={reset}>
                            Reset order
                        </button>
                    </div>
                }
            >
                <div className="head-themes head-colors" role="group" aria-label={name} {...handlers}>
                    {order.map((each) => (
                        <Swatch
                            key={each}
                            name={each}
                            pressed={current === each}
                            dragged={dragged === each}
                            color={each}
                            onClick={() => onPick(each)}
                        />
                    ))}
                </div>
            </ColorGroup>
        </Tag>
    );
}

/** Lighter at the left, darker at the right, in the hue of the color at hand. */
function ShadeSlider({ value, onChange }: { value: string; onChange: (color: string) => void }) {
    // Kept beside the color, since a color read back from black or white has lost its hue.
    const [kept, setKept] = useState(() => ({ hex: value, hsl: toNumbers(value, "hsl") }));
    const [hue, saturation, lightness] = kept.hex === value ? kept.hsl : toNumbers(value, "hsl");
    const at = (light: number) => fromNumbers([hue, saturation, light], "hsl");

    return (
        <Tag name="ShadeSlider">
            <div className="head-field">
                <HoldSlider
                    label="Lighter or darker"
                    min={0}
                    max={100}
                    value={100 - lightness}
                    style={{ "--track": `linear-gradient(90deg,${[100, 50, 0].map(at)})`, "--thumb": value } as CSSProperties}
                    onChange={(darkness) => {
                        const light = 100 - darkness;
                        const hex = at(light);
                        setKept({ hex, hsl: [hue, saturation, light] });
                        onChange(hex);
                    }}
                />
            </div>
        </Tag>
    );
}
