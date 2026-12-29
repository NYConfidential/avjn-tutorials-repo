import { Tag } from "../Tag";
import { Slider } from "./Slider";
import { fromNumbers, toNumbers } from "./themes";
import { type CSSProperties, useState } from "react";

const clamp = (value: number) => Math.min(100, Math.max(0, value));
const mean = (all: number[][], part: number) => Math.round(all.reduce((sum, each) => sum + each[part], 0) / all.length);

/** The colors as picked, and where the two sliders have moved them to since. */
function start(colors: string[]) {
    const base = colors.map((color) => toNumbers(color, "hsl"));
    return { key: colors.join(), base, saturation: mean(base, 1), lightness: mean(base, 2) };
}

interface ShadeSlidersProps {
    /** One color, or the colors of a gradient, which move together. */
    colors: string[];
    onChange: (colors: string[]) => void;
}

/** Lightness, from lighter to darker, and saturation, from muted to vivid. */
export function ShadeSliders({ colors, onChange }: ShadeSlidersProps) {
    // Kept beside the colors: black and white have lost their hue, and a color at an end its distance to the others.
    const [kept, setKept] = useState(() => start(colors));
    const now = kept.key === colors.join() ? kept : start(colors);
    const from = { saturation: mean(now.base, 1), lightness: mean(now.base, 2) };

    const moved = (saturation: number, lightness: number) =>
        now.base.map(([h, s, l]) =>
            fromNumbers([h, clamp(s + saturation - from.saturation), clamp(l + lightness - from.lightness)], "hsl"),
        );

    function set(saturation: number, lightness: number) {
        const next = moved(saturation, lightness);
        setKept({ ...now, saturation, lightness, key: next.join() });
        onChange(next);
    }

    const [hue] = now.base[0];
    const track = (stops: number[][]) => `linear-gradient(90deg,${stops.map((each) => fromNumbers(each, "hsl"))})`;
    const thumb = colors[0];

    return (
        <Tag name="ShadeSliders">
            <div className="head-shade">
                <span aria-hidden="true">Lightness</span>
                <Slider
                    label="Lightness"
                    min={0}
                    max={100}
                    value={100 - now.lightness}
                    style={
                        {
                            "--track": track([100, 50, 0].map((light) => [hue, now.saturation, light])),
                            "--thumb": thumb,
                        } as CSSProperties
                    }
                    onChange={(darkness) => set(now.saturation, 100 - darkness)}
                />
                <span aria-hidden="true">Saturation</span>
                <Slider
                    label="Saturation"
                    min={0}
                    max={100}
                    value={now.saturation}
                    style={
                        {
                            "--track": track([0, 100].map((saturation) => [hue, saturation, 50])),
                            "--thumb": thumb,
                        } as CSSProperties
                    }
                    onChange={(saturation) => set(saturation, now.lightness)}
                />
            </div>
        </Tag>
    );
}
