/**
 * The color of the lesson headings' gradient, stored as "from,to,strength,fade,angle", such as
 * "#0f8a83,#0f8a83,55,70,90". "" is the app's own blue, which index.css draws.
 */
export function normaliseHeadColor(raw: unknown): string {
    return typeof raw === "string" && /^#[0-9a-f]{6},#[0-9a-f]{6},\d{1,3},\d{1,3},\d{2,3}$/.test(raw) ? raw : "";
}

/** The gradient for both themes at once; light-dark() picks by the color scheme where it is drawn. */
export function headGradient(value: string): string {
    const [from, to, strength, fade, angle] = value.split(",");

    const stop = (color: string, share: number) => {
        const mix = (factor: number, base: string) =>
            `color-mix(in srgb,${color} ${Math.round(Number(strength) * factor * share)}%,${base})`;

        return `light-dark(${mix(0.5, "#fff")},${mix(0.7, "#16171d")})`;
    };

    return `linear-gradient(${angle}deg,${stop(from, 1)},${stop(to, 1 - Number(fade) / 100)})`;
}
