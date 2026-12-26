import { Tag } from "../Tag";
import { HoldSlider } from "./HoldSlider";
import { hexToShade, HUE_MAX, hueOf, type Shade, type ShadeRange, shadeToHex } from "./themes";
import { useHold } from "./useHold";
import { type CSSProperties, type KeyboardEvent, useState } from "react";

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

const ARROWS: Record<string, [number, number]> = {
    ArrowLeft: [-0.02, 0],
    ArrowRight: [0.02, 0],
    ArrowUp: [0, 0.02],
    ArrowDown: [0, -0.02],
};

interface ShadeAreaProps {
    value: string;
    range: ShadeRange;
    /** Takes a picked color and answers with the one put in use, which may be adjusted to stay readable. */
    onChange: (value: string) => string;
}

/**
 * A square to drag a finger across after a press and hold, paler to richer from left to right and darker toward the bottom, with a strip for
 * the hue under it.
 */
export function ShadeArea({ value, range, onChange }: ShadeAreaProps) {
    // Kept beside the color, since turning a color back into its hue and shade loses a little on every move.
    const [kept, setKept] = useState<{ hex: string; shade: Shade }>(() => ({ hex: value, shade: hexToShade(value) }));
    const shade = kept.hex === value ? kept.shade : hexToShade(value);
    const { hue, saturation, brightness } = shade;

    function set(change: Partial<Shade>) {
        const next = { ...shade, ...change };
        setKept({ hex: onChange(shadeToHex(next)), shade: next });
    }

    type Ends = readonly [number, number];
    const span = (share: number, [min, max]: Ends) => min + clamp(share, 0, 1) * (max - min);
    const place = (amount: number, [min, max]: Ends) => clamp((amount - min) / (max - min), 0, 1) * 100;

    const hold = useHold<HTMLDivElement>((x, y, box) => {
        set({
            saturation: span((x - box.left) / box.width, range.saturation),
            brightness: span(1 - (y - box.top) / box.height, range.brightness),
        });
    }, true);

    const corner = (s: 0 | 1, b: 0 | 1) => shadeToHex({ hue, saturation: range.saturation[s], brightness: range.brightness[b] });

    function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const step = ARROWS[event.key];
        if (!step) {
            return;
        }
        event.preventDefault();
        set({
            saturation: clamp(saturation + step[0] * (range.saturation[1] - range.saturation[0]), ...range.saturation),
            brightness: clamp(brightness + step[1] * (range.brightness[1] - range.brightness[0]), ...range.brightness),
        });
    }

    return (
        <Tag name="ShadeArea">
            <div className="shade-area">
                <div
                    className="shade-square"
                    role="slider"
                    tabIndex={0}
                    aria-label="Shade"
                    aria-valuenow={Math.round(saturation * 100)}
                    aria-valuetext={`Richness ${Math.round(saturation * 100)}%, brightness ${Math.round(brightness * 100)}%`}
                    style={
                        {
                            "--top-left": corner(0, 1),
                            "--top-right": corner(1, 1),
                            "--bottom-left": corner(0, 0),
                            "--bottom-right": corner(1, 0),
                        } as CSSProperties
                    }
                    {...hold}
                    onKeyDown={onKeyDown}
                >
                    <span
                        style={{
                            left: `${place(saturation, range.saturation)}%`,
                            top: `${100 - place(brightness, range.brightness)}%`,
                            background: value,
                        }}
                    />
                </div>
                <HoldSlider
                    className="shade-hue"
                    label="Hue"
                    min={0}
                    max={HUE_MAX}
                    value={hueOf(value)}
                    style={{ "--thumb": value } as CSSProperties}
                    onChange={(next) => set({ hue: next })}
                />
            </div>
        </Tag>
    );
}
