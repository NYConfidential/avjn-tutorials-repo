import { Slider } from "../Slider";
import { Tag } from "../Tag";
import { hexToShade, HUE_MAX, hueOf, type Shade, shadeToHex } from "./themes";
import { type CSSProperties, type KeyboardEvent, type PointerEvent, useState } from "react";

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

const ARROWS: Record<string, [number, number]> = {
    ArrowLeft: [-0.02, 0],
    ArrowRight: [0.02, 0],
    ArrowUp: [0, 0.02],
    ArrowDown: [0, -0.02],
};

interface ShadeAreaProps {
    value: string;
    onChange: (value: string) => void;
}

/**
 * A square to drag a finger across, paler to richer from left to right and darker toward black at the bottom, with a strip for
 * the hue under it.
 */
export function ShadeArea({ value, onChange }: ShadeAreaProps) {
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

    const share = (amount: number) => clamp(amount, 0, 1);

    function pick({ clientX: x, clientY: y, currentTarget }: PointerEvent<HTMLDivElement>) {
        const box = currentTarget.getBoundingClientRect();
        set({ saturation: share((x - box.left) / box.width), brightness: share(1 - (y - box.top) / box.height) });
    }

    const pure = shadeToHex({ hue, saturation: 1, brightness: 1 });

    function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const step = ARROWS[event.key];
        if (!step) {
            return;
        }
        event.preventDefault();
        set({ saturation: share(saturation + step[0]), brightness: share(brightness + step[1]) });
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
                    style={{ "--hue": pure } as CSSProperties}
                    onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture?.(e.pointerId);
                        pick(e);
                    }}
                    onPointerMove={(e) => {
                        if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
                            pick(e);
                        }
                    }}
                    onKeyDown={onKeyDown}
                >
                    <span
                        style={{
                            left: `${saturation * 100}%`,
                            top: `${100 - brightness * 100}%`,
                            background: value,
                        }}
                    />
                </div>
                <Slider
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
