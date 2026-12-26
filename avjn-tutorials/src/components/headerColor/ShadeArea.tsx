import { Tag } from "../Tag";
import { HoldSlider } from "./HoldSlider";
import { hexToShade, HUE_MAX, hueOf, type Shade, SHADE_MIN, shadeToHex } from "./themes";
import { useHold } from "./useHold";
import { type CSSProperties, type KeyboardEvent, useState } from "react";

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

const ARROWS: Record<string, [number, number]> = {
    ArrowLeft: [-0.02, 0],
    ArrowRight: [0.02, 0],
    ArrowUp: [0, 0.02],
    ArrowDown: [0, -0.02],
};

/**
 * A square to drag a finger across after a press and hold, paler to richer from left to right and darker toward the bottom, with a strip for
 * the hue under it.
 */
export function ShadeArea({ value, onChange }: { value: string; onChange: (value: string) => void }) {
    // Kept beside the color, since turning a color back into its hue and shade loses a little on every move.
    const [kept, setKept] = useState<{ hex: string; shade: Shade }>(() => ({ hex: value, shade: hexToShade(value) }));
    const shade = kept.hex === value ? kept.shade : hexToShade(value);
    const { hue, saturation, brightness } = shade;

    function set(change: Partial<Shade>) {
        const next = { ...shade, ...change };
        const hex = shadeToHex(next);
        setKept({ hex, shade: next });
        onChange(hex);
    }

    const span = (share: number, min: number) => min + clamp(share, 0, 1) * (1 - min);
    const place = (amount: number, min: number) => clamp((amount - min) / (1 - min), 0, 1) * 100;

    const hold = useHold<HTMLDivElement>((x, y, box) => {
        set({
            saturation: span((x - box.left) / box.width, SHADE_MIN.saturation),
            brightness: span(1 - (y - box.top) / box.height, SHADE_MIN.brightness),
        });
    }, true);

    function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const step = ARROWS[event.key];
        if (!step) {
            return;
        }
        event.preventDefault();
        set({
            saturation: clamp(saturation + step[0], SHADE_MIN.saturation, 1),
            brightness: clamp(brightness + step[1], SHADE_MIN.brightness, 1),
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
                            "--corner": shadeToHex({ hue, saturation: 1, brightness: 1 }),
                            "--pale": shadeToHex({ hue, saturation: SHADE_MIN.saturation, brightness: 1 }),
                        } as CSSProperties
                    }
                    {...hold}
                    onKeyDown={onKeyDown}
                >
                    <span
                        style={{
                            left: `${place(saturation, SHADE_MIN.saturation)}%`,
                            top: `${100 - place(brightness, SHADE_MIN.brightness)}%`,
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
