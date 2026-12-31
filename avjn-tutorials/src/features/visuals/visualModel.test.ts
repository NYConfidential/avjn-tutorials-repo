import { isTutorialVisual } from "./visualModel";
import { describe, expect, it } from "vitest";

describe("tutorial visual content", () => {
    it.each(["images/threading/example.svg", "samples/photo.webp", "diagram.1.png"])("accepts %s", (src) => {
        expect(isTutorialVisual({ type: "image", src, alt: "Example" })).toBe(true);
    });

    it.each([
        "../example.svg",
        "images/../example.png",
        "https://example.org/example.svg",
        "/content/example.svg",
        "%2e%2e/example.webp",
        "example.svg?raw=1",
        "example.svg#target",
        "example.gif",
    ])("rejects unsafe or unsupported image path %s", (src) => {
        expect(isTutorialVisual({ type: "image", src, alt: "Example" })).toBe(false);
    });

    it.each([
        "flowchart TD\nA --> B",
        "sequenceDiagram\nA->>B: Call",
        "stateDiagram-v2\n[*] --> Waiting",
        "classDiagram\nclass Worker",
        "architecture-beta\nservice worker(server)[Worker]",
    ])("accepts a static diagram definition %s", (definition) => {
        expect(isTutorialVisual({ type: "diagram", definition, description: "Example" })).toBe(true);
    });

    it.each([
        'flowchart TD\nclick A "https://example.org"',
        "flowchart TD\nA[\"<img src='https://example.org/image'>\"]",
        "flowchart TD\n%%{init: {'securityLevel': 'loose'}}%%",
        "---\nconfig:\n  securityLevel: loose\n---\nflowchart TD\nA --> B",
        "mindmap\n  Unsupported",
    ])("rejects directives, active content, and unsupported diagram types: %s", (definition) => {
        expect(isTutorialVisual({ type: "diagram", definition, description: "Example" })).toBe(false);
    });

    it("requires comparison tables to have accessible text and matching columns", () => {
        const table = {
            type: "table",
            description: "Compare collection lookup costs",
            columns: ["Collection", "Lookup"],
            rows: [["List", "Linear scan"]],
        };

        expect(isTutorialVisual(table)).toBe(true);
        expect(isTutorialVisual({ ...table, description: " " })).toBe(false);
        expect(isTutorialVisual({ ...table, columns: ["Collection"] })).toBe(false);
        expect(isTutorialVisual({ ...table, rows: [["List"]] })).toBe(false);
        expect(isTutorialVisual({ ...table, rows: [["List", { label: "Linear scan" }]] })).toBe(false);
    });

    it("requires valid chart data and provenance for measured data", () => {
        const chart = {
            type: "chart",
            chart: "line",
            description: "Timing over two runs",
            dataKind: "illustrative",
            series: [{ name: "Elapsed time", points: [{ x: 0, y: 2 }] }],
        };

        expect(isTutorialVisual(chart)).toBe(true);
        expect(isTutorialVisual({ ...chart, dataKind: "measured" })).toBe(false);
        expect(isTutorialVisual({ ...chart, dataKind: "measured", measurement: "Local run, .NET 10, 16 CPU cores" })).toBe(true);
        expect(isTutorialVisual({ ...chart, series: [{ name: "Elapsed time", points: [{ x: 0, y: Infinity }] }] })).toBe(false);
        expect(isTutorialVisual({ ...chart, chart: "bar", categories: ["Small"], series: [{ name: "A", values: [1, 2] }] })).toBe(
            false,
        );
        expect(isTutorialVisual({ ...chart, chart: "pie", slices: [{ name: "Empty", value: 0 }] })).toBe(false);
    });
});
