import { Slider } from "../Slider";
import { Tag } from "../Tag";
import { fromNumbers, toNumbers } from "./themes";
import { type CSSProperties, useState } from "react";

const mean = (all: number[][], part: number) => Math.round(all.reduce((sum, each) => sum + each[part], 0) / all.length);

/** Moves a value from where it is towards 0 (-100) or 100 (100), so that no position of a slider is wasted. */
const toward = (value: number, position: number) =>
    position < 0 ? value * (1 + position / 100) : value + (100 - value) * (position / 100);

/** The colors as picked, and both sliders in the middle. */
function start(colors: string[]) {
    return { key: colors.join(), picked: colors, saturation: 0, darkness: 0 };
}

interface ShadeSlidersProps {
    /** One color, or the colors of a gradient, which move together. */
    colors: string[];
    onChange: (colors: string[]) => void;
    /** Writes the names out on a phone too, where a group's sliders are named by one letter. */
    full?: boolean;
}

/**
 * Lightness, from lighter to darker, and saturation, from muted to vivid. The middle of each is the color as picked, and
 * picking another one puts both back there.
 */
export function ShadeSliders({ colors, onChange, full }: ShadeSlidersProps) {
    // Kept beside the colors: black and white have lost their hue, so the way back starts from the color as picked.
    const [kept, setKept] = useState(() => start(colors));
    const now = kept.key === colors.join() ? kept : start(colors);
    const base = now.picked.map((color) => toNumbers(color, "hsl"));

    function set(saturation: number, darkness: number) {
        // A gradient stops just short of the ends: all white or all black, it would be one color, and stored as solid.
        const reach = new Set(now.picked).size > 1 ? 0.95 : 1;

        const next =
            saturation || darkness
                ? base.map(([h, s, l]) => fromNumbers([h, toward(s, saturation * reach), toward(l, -darkness * reach)], "hsl"))
                : now.picked;

        setKept({ ...now, saturation, darkness, key: next.join() });
        onChange(next);
    }

    const [hue] = base[0];
    const saturation = mean(base, 1);
    const lightness = mean(base, 2);
    const track = (stops: number[][]) => `linear-gradient(90deg,${stops.map((each) => fromNumbers(each, "hsl"))})`;
    const thumb = colors[0];
    // Very light and very dark colors would leave no saturation to see on the track.
    const shown = Math.min(75, Math.max(25, lightness));
    // White and black have no hue to show.
    const vivid = lightness > 0 && lightness < 100 ? 100 : 0;

    return (
        <Tag name="ShadeSliders">
            <div className="head-shade">
                <SliderName name="Lightness" full={full} />
                <Slider
                    label="Lightness"
                    usual={0}
                    min={-100}
                    max={100}
                    value={now.darkness}
                    style={
                        {
                            "--track": track([100, lightness, 0].map((light) => [hue, saturation, light])),
                            "--thumb": thumb,
                        } as CSSProperties
                    }
                    onChange={(darkness) => set(now.saturation, darkness)}
                />
                <SliderName name="Saturation" full={full} />
                <Slider
                    label="Saturation"
                    usual={0}
                    min={-100}
                    max={100}
                    value={now.saturation}
                    style={
                        {
                            "--track": track([0, Math.min(saturation, vivid), vivid].map((each) => [hue, each, shown])),
                            "--thumb": thumb,
                        } as CSSProperties
                    }
                    onChange={(position) => set(position, now.darkness)}
                />
            </div>
        </Tag>
    );
}

/** A slider's name, for the eye only: the slider says it to a screen reader. */
function SliderName({ name, full }: { name: string; full?: boolean }) {
    return (
        <span aria-hidden="true">
            {full ? (
                name
            ) : (
                <>
                    <span className="head-long">{name}</span>
                    <span className="head-short">{name[0]}</span>
                </>
            )}
        </span>
    );
}
