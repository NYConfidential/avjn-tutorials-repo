import { spawnSync } from "node:child_process";
import path from "node:path";
import { parseArgs } from "node:util";

import { getSettings, readMetrics } from "./tutorial-metrics.mjs";
import scopeTools from "./tutorial-scope.cjs";
import { compareSnapshots, saveSnapshot } from "./tutorial-snapshots.mjs";

const { getTutorial, tutorials } = scopeTools;

const usage = `Run from avjn-tutorials:
  npm run tutorial -- list [--tutorial ID]
  npm run tutorial -- metrics --tutorial ID [--module STABLE_ID ...]
  npm run tutorial -- validate --tutorial ID [--module STABLE_ID ...]
  npm run tutorial -- snapshot --tutorial ID [--module STABLE_ID ...] --out FILE [--revision SHA]
  npm run tutorial -- compare --before FILE --after FILE
  npm run tutorial -- report --before FILE --after FILE
Add --json to any command. Use npm run --silent tutorial for machine-readable stdout.`;

const string = { type: "string" };
const scopeOptions = { tutorial: string, module: { ...string, multiple: true, default: [] } };

const optionsByCommand = {
    list: { tutorial: string },
    metrics: scopeOptions,
    validate: scopeOptions,
    snapshot: { ...scopeOptions, out: string, revision: string },
    compare: { before: string, after: string },
    report: { before: string, after: string },
};

const labels = {
    proseWords: "Prose words",
    instructionalWords: "Prose plus prompt and hint words",
    examples: "Instructional examples",
    runnableExamples: "Runnable code blocks",
    exercises: "Exercises",
    solutions: "Solutions",
    visuals: "Visuals",
    chart: "Charts",
    diagram: "Diagrams",
    image: "Images",
    table: "Tables",
    quizzes: "Quiz sets",
    quizQuestions: "Quiz questions",
    inlineQuizQuestions: "Inline quiz questions",
    interviewQuestions: "Interview questions",
    interviewFollowUps: "Interview follow-ups",
};

const format = new Intl.NumberFormat("en-US");
const signed = new Intl.NumberFormat("en-US", { signDisplay: "exceptZero" });

function print(result, json, render) {
    console.log(json ? JSON.stringify(result, null, 4) : render(result));
}

function renderList(result) {
    const { tutorial, modules } = result;
    return tutorial
        ? [`${tutorial.title} (${tutorial.id})`, ...modules.map((m) => `  ${m.position}. ${m.title} (stable ID ${m.id})`)].join(
              "\n",
          )
        : result.map(({ id, title }) => `${id}  ${title}`).join("\n");
}

function list({ tutorial, json }) {
    const result = tutorial ? getTutorial(tutorial) : null;
    print(
        result
            ? {
                  tutorial: { id: result.entry.id, title: result.entry.title },
                  modules: result.modules.map(({ id, title }, i) => ({ id, title, position: i + 1 })),
                  checkpoints: getSettings(tutorial).checkpoints ?? [],
              }
            : tutorials.map(({ id, title }) => ({ id, title })),
        json,
        renderList,
    );
}

function showFindings(findings) {
    return Object.entries(findings)
        .filter(([, ids]) => ids.length)
        .map(([name, ids]) => `${name} ${ids.length} (${ids.slice(0, 3).join(", ")}${ids.length > 3 ? ", …" : ""})`)
        .join("; ");
}

function showTarget(progress) {
    return progress
        ? `Curriculum target progress ${format.format(progress.words)} / ${format.format(progress.preferred)} words`
        : null;
}

function renderMetrics(result) {
    const { title, selected, modules, wordProfile, scopeTotals, tutorialTotals, progress } = result;
    return [
        `${title} · ${selected.length ? `stable module IDs ${selected.join(", ")}` : "full tutorial"} · ${wordProfile} profile`,
        `Measured words  ${format.format(scopeTotals.measuredWords)}`,
        ...(selected.length && tutorialTotals
            ? [`Full tutorial  ${format.format(tutorialTotals.measuredWords)} measured words`]
            : []),
        ...Object.entries(scopeTotals.counts).map(([key, value]) => `${labels[key] ?? key}  ${format.format(value)}`),
        showTarget(progress),
        ...modules.map((module) => {
            const notes = showFindings(module.findings);
            return `  ${module.id} ${module.title} [${module.contentStatus}] · ${format.format(module.measuredWords)} measured words${module.targetWords ? ` / ${format.format(module.targetWords)} target` : ""}${notes ? ` · ${notes}` : ""}`;
        }),
    ]
        .filter(Boolean)
        .join("\n");
}

function validate({ tutorial, module, json }) {
    const args = ["--tutorial", tutorial, ...module.flatMap((id) => ["--module", id]), "--json"];

    const checks = ["validate-content.cjs", "check-refs.mjs"].map((script) => {
        const result = spawnSync(process.execPath, [path.join(import.meta.dirname, script), ...args], {
            encoding: "utf8",
            maxBuffer: 8 * 1024 * 1024,
        });

        if (result.error) throw result.error;
        if (!result.stdout.trim()) throw new Error(result.stderr.trim() || `${script} did not return validation results.`);
        return { passed: result.status === 0, ...JSON.parse(result.stdout) };
    });

    const [content, references] = checks;
    print({ tutorial, modules: module, content, references }, json, () =>
        [
            `Content validation ${content.passed ? "passed" : "failed"} (${content.errors.length} errors, ${content.warnings.length} warnings)`,
            ...content.errors,
            ...content.warnings,
            `${references.linked} resolved references, ${references.unresolved.length} unresolved, ${references.formatting.length} formatting issues`,
            ...references.unresolved,
            ...references.formatting,
        ].join("\n"),
    );
    if (!checks.every(({ passed }) => passed)) process.exitCode = 1;
}

function showDelta({ before, after, change }) {
    return `${format.format(before)} | ${format.format(after)} | ${signed.format(change)}`;
}

function renderComparison(result, report) {
    const { title, selected, wordProfile, revisions, scope, wholeTutorial, modules, stableIdsPreserved, progress } = result;
    return [
        `# ${title} — ${report ? "Completion report" : "Snapshot comparison"}`,
        "",
        `Scope includes ${selected.length ? `stable module IDs ${selected.join(", ")}` : "the full tutorial"} using the ${wordProfile} word profile.`,
        `Revisions ${revisions.before ?? "unrecorded"} → ${revisions.after ?? "unrecorded"}.`,
        "",
        "| Metric | Before | After | Change |",
        "| --- | ---: | ---: | ---: |",
        `| Scope measured words | ${showDelta(scope.measuredWords)} |`,
        ...(selected.length ? [`| Tutorial measured words | ${showDelta(wholeTutorial.measuredWords)} |`] : []),
        ...Object.entries(labels)
            .filter(([key]) => scope.counts[key].before || scope.counts[key].after)
            .map(([key, label]) => `| ${label} | ${showDelta(scope.counts[key])} |`),
        "",
        showTarget(progress),
        stableIdsPreserved ? "All previously recorded stable IDs remain in scope." : "Stable ID check failed.",
        "",
        "| Stable module ID | Before | After | Change |",
        "| --- | ---: | ---: | ---: |",
        ...modules.map((module) => `| ${module.id} | ${showDelta(module.words)} |`),
        "",
        ...modules
            .filter((module) => module.addedIds.length || module.removedIds.length || (report && showFindings(module.findings)))
            .map((module) => {
                const missing = module.removedIds.slice(0, 5).join(", ");
                const extra = module.removedIds.length > 5 ? ", …" : "";
                const notes = report ? showFindings(module.findings) : "";
                return `- ID ${module.id} [${module.contentBefore} → ${module.contentAfter}] · ${module.addedIds.length} new IDs${missing ? ` · missing IDs ${missing}${extra}` : ""}${notes ? ` · ${notes}` : ""}`;
            }),
        ...(report
            ? [
                  "",
                  "Record validation commands and results, feature and dev SHAs, and deployment initiation from the execution record.",
              ]
            : []),
    ]
        .filter((line) => line !== null)
        .join("\n");
}

function main([command, ...args]) {
    if (!command || command === "--help") {
        console.log(usage);
        return;
    }

    if (!Object.hasOwn(optionsByCommand, command)) throw new Error(`Unknown command "${command}". Run with --help.`);

    const { values } = parseArgs({ args, options: { ...optionsByCommand[command], json: { type: "boolean" } } });
    if (command === "list") return list(values);
    if (command === "compare" || command === "report") {
        if (!values.before || !values.after) throw new Error("--before and --after are required.");
        const result = compareSnapshots(values.before, values.after);
        print(result, values.json, (comparison) => renderComparison(comparison, command === "report"));
        if (!result.stableIdsPreserved) process.exitCode = 1;
        return;
    }

    if (!values.tutorial) throw new Error("--tutorial is required.");
    if (command === "validate") return validate(values);
    if (command === "snapshot" && !values.out) throw new Error("--out is required for a snapshot.");

    const metrics = readMetrics(values.tutorial, values.module, { includeWhole: command === "snapshot" });

    if (command === "snapshot") {
        const { revision } = saveSnapshot(values.out, metrics, values.revision);
        print({ file: values.out, revision }, values.json, ({ file }) => `Saved snapshot to ${file}`);
    } else {
        const { modules, ...summary } = metrics;

        const result = {
            ...summary,
            modules: modules.map((module) => {
                const moduleSummary = { ...module };
                delete moduleSummary.ids;
                return moduleSummary;
            }),
        };

        print(result, values.json, renderMetrics);
    }
}

try {
    main(process.argv.slice(2));
} catch (error) {
    console.error(`Tutorial tooling: ${error.message}`);
    process.exitCode = 1;
}
