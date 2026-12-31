import type { ChartVisual, Point } from "./visualModel";

type CartesianChart = Exclude<ChartVisual, { chart: "pie" }>;

const LEFT = 62;
const RIGHT = 444;
const TOP = 20;
const BOTTOM = 197;
const WIDTH = 460;
const HEIGHT = 230;
const format = new Intl.NumberFormat("en", { maximumSignificantDigits: 4 });

function scale(values: number[], start: number, end: number) {
    const min = Math.min(...values);
    const max = Math.max(...values);
    // Normalize first so a domain spanning large positive and negative values cannot overflow.
    const magnitude = Math.max(Math.abs(min), Math.abs(max)) || 1;
    const low = min / magnitude;
    const high = max / magnitude;

    return {
        at: (value: number) =>
            min === max ? (start + end) / 2 : start + ((value / magnitude - low) / (high - low)) * (end - start),
        ticks:
            min === max
                ? [min]
                : [
                      min,
                      (low * 0.75 + high * 0.25) * magnitude,
                      (low * 0.5 + high * 0.5) * magnitude,
                      (low * 0.25 + high * 0.75) * magnitude,
                      max,
                  ],
    };
}

function seriesColor(index: number) {
    return "hsl(" + ((index * 137.51 + 214) % 360) + " 66% var(--plot-lightness))";
}

function axisLabel(axis: CartesianChart["xAxis"], fallback: string) {
    return (axis?.label || fallback) + (axis?.unit ? " (" + axis.unit + ")" : "");
}

function legend(names: string[]) {
    return (
        <ul className="tutorial-chart-legend" aria-label="Legend">
            {names.map((name, i) => (
                <li key={i}>
                    <span aria-hidden="true" style={{ background: seriesColor(i) }} />
                    {name}
                </li>
            ))}
        </ul>
    );
}

function Pie({ visual }: { visual: Extract<ChartVisual, { chart: "pie" }> }) {
    const magnitude = Math.max(...visual.slices.map((s) => s.value));
    const total = visual.slices.reduce((sum, s) => sum + s.value / magnitude, 0);
    const sectors: { name: string; value: number; size: number; start: number }[] = [];
    let offset = 0;

    for (const slice of visual.slices) {
        const size = (slice.value / magnitude / total) * 100;
        sectors.push({ ...slice, size, start: offset });
        offset += size;
    }

    return (
        <>
            <svg className="tutorial-chart-pie" viewBox="0 0 220 220" role="img" aria-label={visual.description}>
                {sectors.map(({ name, value, size, start }, index) =>
                    size > 0 ? (
                        <circle
                            key={index}
                            cx="110"
                            cy="110"
                            r="53"
                            fill="none"
                            stroke={seriesColor(index)}
                            strokeWidth="106"
                            pathLength="100"
                            strokeDasharray={size + " " + (100 - size)}
                            strokeDashoffset={-start}
                            transform="rotate(-90 110 110)"
                        >
                            <title>
                                {name}: {format.format(value)} {visual.unit}
                            </title>
                        </circle>
                    ) : null,
                )}
            </svg>
            {legend(visual.slices.map((s) => s.name + ": " + format.format(s.value) + (visual.unit ? " " + visual.unit : "")))}
        </>
    );
}

function ChartData({ visual }: { visual: CartesianChart }) {
    const xLabel = axisLabel(visual.xAxis, visual.chart === "bar" ? "Category" : "X");
    const yLabel = axisLabel(visual.yAxis, "Y");

    return (
        <details className="tutorial-chart-data">
            <summary>View chart data</summary>
            <div className="tutorial-chart-table">
                <table aria-label={visual.title || "Chart data"}>
                    <thead>
                        <tr>
                            <th scope="col">Series</th>
                            <th scope="col">{xLabel}</th>
                            <th scope="col">{yLabel}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visual.chart === "bar"
                            ? visual.series.flatMap((s, i) =>
                                  s.values.map((value, j) => (
                                      <tr key={i + "-" + j}>
                                          <td>{s.name}</td>
                                          <td>{visual.categories[j]}</td>
                                          <td>{value}</td>
                                      </tr>
                                  )),
                              )
                            : visual.series.flatMap((s, i) =>
                                  s.points.map(({ x, y }, j) => (
                                      <tr key={i + "-" + j}>
                                          <td>{s.name}</td>
                                          <td>{x}</td>
                                          <td>{y}</td>
                                      </tr>
                                  )),
                              )}
                    </tbody>
                </table>
            </div>
        </details>
    );
}

function Cartesian({ visual }: { visual: CartesianChart }) {
    const bar = visual.chart === "bar";

    const y = scale(
        bar ? [0, ...visual.series.flatMap((s) => s.values)] : visual.series.flatMap((s) => s.points.map((p) => p.y)),
        BOTTOM,
        TOP,
    );

    const x = scale(bar ? [0, visual.categories.length] : visual.series.flatMap((s) => s.points.map((p) => p.x)), LEFT, RIGHT);

    const xLabels = bar
        ? visual.categories.flatMap((s, i) =>
              i % Math.ceil(visual.categories.length / 6) === 0
                  ? [{ at: x.at(i + 0.5), label: s.length > 13 ? s.slice(0, 12) + "…" : s }]
                  : [],
          )
        : x.ticks.map((t) => ({ at: x.at(t), label: format.format(t) }));

    const width = bar ? (RIGHT - LEFT) / visual.categories.length / (visual.series.length + 1) : 0;

    const coords = (p: Point) => x.at(p.x) + "," + y.at(p.y);

    return (
        <>
            <p className="tutorial-chart-axis">{axisLabel(visual.yAxis, "Y")}</p>
            <svg
                className="tutorial-chart-plot"
                viewBox={"0 0 " + WIDTH + " " + HEIGHT}
                role="img"
                aria-label={visual.description}
            >
                {y.ticks.map((t, i) => (
                    <g key={"y-tick-" + i}>
                        <line className="tutorial-chart-grid" x1={LEFT} y1={y.at(t)} x2={RIGHT} y2={y.at(t)} />
                        <text x={LEFT - 6} y={y.at(t)} dominantBaseline="middle" textAnchor="end">
                            {format.format(t)}
                        </text>
                    </g>
                ))}
                <path className="tutorial-chart-axis-line" d={"M" + LEFT + " " + TOP + "V" + BOTTOM + "H" + RIGHT} />
                {xLabels.map(({ at, label }, i) => (
                    <text key={"x-tick-" + i} x={at} y={BOTTOM + 19} textAnchor="middle">
                        {label}
                    </text>
                ))}
                {bar
                    ? visual.series.flatMap((s, i) =>
                          s.values.map((v, j) => (
                              <rect
                                  key={i + "-" + j}
                                  fill={seriesColor(i)}
                                  x={x.at(j) + width * (i + 0.5)}
                                  y={Math.min(y.at(v), y.at(0))}
                                  width={width}
                                  height={Math.abs(y.at(v) - y.at(0))}
                              >
                                  <title>
                                      {s.name}, {visual.categories[j]}: {v}
                                  </title>
                              </rect>
                          )),
                      )
                    : visual.series.map((s, i) => (
                          <g key={"series-" + i}>
                              {visual.chart === "line" && (
                                  <polyline
                                      fill="none"
                                      stroke={seriesColor(i)}
                                      strokeWidth="2.5"
                                      points={s.points.map(coords).join(" ")}
                                  />
                              )}
                              {s.points.map((p, j) => (
                                  <circle key={j} fill={seriesColor(i)} cx={x.at(p.x)} cy={y.at(p.y)} r="4">
                                      <title>
                                          {s.name}: {p.x}, {p.y}
                                      </title>
                                  </circle>
                              ))}
                          </g>
                      ))}
            </svg>
            <p className="tutorial-chart-axis">{axisLabel(visual.xAxis, bar ? "Category" : "X")}</p>
            {legend(visual.series.map((s) => s.name))}
            <ChartData visual={visual} />
        </>
    );
}

export function TutorialChart({ visual }: { visual: ChartVisual }) {
    return (
        <div className="tutorial-chart">
            {visual.chart === "pie" ? <Pie visual={visual} /> : <Cartesian visual={visual} />}
            <p className="tutorial-chart-provenance">
                {visual.dataKind === "illustrative" ? "Illustrative data" : "Measured results"}
                {visual.measurement ? " · " + visual.measurement : ""}
            </p>
        </div>
    );
}
