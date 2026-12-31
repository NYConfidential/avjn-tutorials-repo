interface VisualText {
    title?: string;
    caption?: string;
}

export interface ImageVisual extends VisualText {
    type: "image";
    src: string;
    alt: string;
}

export interface DiagramVisual extends VisualText {
    type: "diagram";
    definition: string;
    description: string;
}

interface ChartText extends VisualText {
    type: "chart";
    description: string;
    dataKind: "illustrative" | "measured";
    /** Measurement conditions and a reproducible source are required for measured data. */
    measurement?: string;
}

interface Axis {
    label?: string;
    unit?: string;
}

export interface Point {
    x: number;
    y: number;
}

export type ChartVisual = ChartText &
    (
        | {
              chart: "line" | "scatter";
              xAxis?: Axis;
              yAxis?: Axis;
              series: { name: string; points: Point[] }[];
          }
        | {
              chart: "bar";
              xAxis?: Axis;
              yAxis?: Axis;
              categories: string[];
              series: { name: string; values: number[] }[];
          }
        | { chart: "pie"; unit?: string; slices: { name: string; value: number }[] }
    );

export interface TableVisual extends VisualText {
    type: "table";
    description: string;
    columns: string[];
    rows: string[][];
}

export type Visual = ImageVisual | DiagramVisual | ChartVisual | TableVisual;

function object(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

function optionalText(value: unknown) {
    return value === undefined || text(value);
}

function axis(value: unknown) {
    return value === undefined || (object(value) && optionalText(value.label) && optionalText(value.unit));
}

function list(value: unknown, limit: number): value is unknown[] {
    return Array.isArray(value) && value.length > 0 && value.length <= limit;
}

function number(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value);
}

/** A literal path inside the current tutorial's content directory. No URL syntax, escapes or traversal. */
export function isVisualImagePath(path: string): boolean {
    return /^(?:[a-z0-9_-]+(?:\.[a-z0-9_-]+)*\/)*[a-z0-9_-]+(?:\.[a-z0-9_-]+)*\.(svg|png|webp)$/i.test(path);
}

/** Restrict definitions to the supported, static Mermaid subset before calling the renderer. */
export function isDiagramDefinition(definition: string): boolean {
    return (
        definition.length <= 16000 &&
        /^(?:flowchart|graph|sequenceDiagram|stateDiagram(?:-v2)?|classDiagram(?:-v2)?|architecture-beta)\b/.test(
            definition.trimStart(),
        ) &&
        !/%%\s*\{|^\s*---\s*$|(?:^|[;\n])\s*(?:click|link|links)\b|<\s*(?:img|a|script|iframe|foreignObject)\b|url\s*\(/im.test(
            definition,
        )
    );
}

function isChart(value: Record<string, unknown>): boolean {
    if (
        !text(value.description) ||
        !optionalText(value.measurement) ||
        !(value.dataKind === "illustrative" || (value.dataKind === "measured" && text(value.measurement)))
    ) {
        return false;
    }

    if (value.chart === "pie") {
        const slices = value.slices;
        return (
            optionalText(value.unit) &&
            list(slices, 30) &&
            slices.every((s) => object(s) && text(s.name) && number(s.value) && s.value >= 0) &&
            slices.some((s) => object(s) && number(s.value) && s.value > 0)
        );
    }

    const { series, categories } = value;
    if (!axis(value.xAxis) || !axis(value.yAxis) || !list(series, 8)) return false;

    if (value.chart === "bar") {
        return (
            list(categories, 40) &&
            categories.every(text) &&
            series.every(
                (s) =>
                    object(s) &&
                    text(s.name) &&
                    Array.isArray(s.values) &&
                    s.values.length === categories.length &&
                    s.values.every(number),
            )
        );
    }

    return (
        (value.chart === "line" || value.chart === "scatter") &&
        series.every(
            (s) =>
                object(s) &&
                text(s.name) &&
                list(s.points, 500) &&
                s.points.every((p) => object(p) && number(p.x) && number(p.y)),
        )
    );
}

/** Used by the runtime and by the content validator, including for server-supplied JSON. */
export function isTutorialVisual(value: unknown): value is Visual {
    if (!object(value) || !optionalText(value.title) || !optionalText(value.caption)) return false;

    switch (value.type) {
        case "table": {
            const { columns, rows } = value;
            return (
                text(value.description) &&
                list(columns, 6) &&
                columns.length >= 2 &&
                columns.every(text) &&
                list(rows, 40) &&
                rows.every((row) => Array.isArray(row) && row.length === columns.length && row.every(text))
            );
        }
        case "image":
            return text(value.src) && isVisualImagePath(value.src) && text(value.alt);
        case "diagram":
            return text(value.description) && text(value.definition) && isDiagramDefinition(value.definition);
        case "chart":
            return isChart(value);
        default:
            return false;
    }
}
