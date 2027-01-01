import { createHash } from "node:crypto";
import path from "node:path";

import scopeTools from "./tutorial-scope.cjs";

const { getTutorial, readJson, selectModules } = scopeTools;
const config = readJson(new URL("../docs/tutorial-development.json", import.meta.url));
const visualTypes = ["chart", "diagram", "image", "table"];

const metricKeys = [
    "lessons",
    "topics",
    "sections",
    "subsections",
    "proseWords",
    "instructionalWords",
    "examples",
    "runnableExamples",
    "exercises",
    "solutions",
    "visuals",
    ...visualTypes,
    "quizzes",
    "quizQuestions",
    "inlineQuizQuestions",
    "interviewQuestions",
    "interviewFollowUps",
];

export function countWords(text) {
    const prose = text
        .replace(/^\s*(`{3,}|~{3,})[^\n]*\n.*?^\s*\1\s*$/gms, " ")
        .replace(/!?\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/https?:\/\/\S+/g, " ");

    return [...prose.matchAll(/(?<![\p{L}\p{N}_])[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*(?![\p{L}\p{N}_])/gu)].length;
}

export function getSettings(id) {
    const override = config.tutorials[id] ?? {};
    const { coverage, wordProfile = config.defaults.wordProfile, ...rest } = override;
    const words = config.wordProfiles[wordProfile];
    return {
        ...rest,
        wordProfile,
        words,
        coverage: { ...config.defaults.coverage, ...coverage },
        measurement: createHash("sha256")
            .update(JSON.stringify([wordProfile, words, rest.target?.bucket]))
            .digest("hex"),
    };
}

function totals() {
    return Object.fromEntries(metricKeys.map((key) => [key, 0]));
}

function wordBucket(id, profile) {
    if (profile.overrides?.[id]) return profile.overrides[id];

    return (
        profile.buckets?.find(({ prefixes }) => prefixes.some((p) => id === p || id.startsWith(`${p}.`)))?.name ??
        profile.defaultBucket
    );
}

function sumWords(fields) {
    return fields.reduce((count, field) => count + countWords(field ?? ""), 0);
}

function walk(node, visit) {
    visit(node);
    for (const child of node.children ?? []) walk(child, visit);
}

function countExercises(prompt) {
    if (!prompt.trim()) return 0;
    if (!/^\s*1[.)]\s+/.test(prompt)) return 1;

    let count = 0;
    for (const match of prompt.matchAll(/^[ \t]*(\d+)[.)][ \t]+/gm)) {
        if (Number(match[1]) === count + 1) count++;
    }
    return count;
}

function countSubsection(node, settings, counts, buckets, findings) {
    const exercise = node.exercise ?? {};
    const prose = [node.explanation, ...(node.pitfalls ?? [])];
    const proseWords = sumWords(prose);
    const instructionalWords = proseWords + sumWords([exercise.prompt, ...(exercise.hints ?? [])]);
    const bucket = wordBucket(node.id, settings.words);
    const bucketCounts = (buckets[bucket] ??= { proseWords: 0, instructionalWords: 0 });
    bucketCounts.proseWords += proseWords;
    bucketCounts.instructionalWords += instructionalWords;
    counts.proseWords += proseWords;
    counts.instructionalWords += instructionalWords;

    const exercises = countExercises(exercise.prompt ?? "");
    const examples = node.codeExamples ?? [];

    const solutions = examples
        .map(({ title, code }) => ({
            match:
                /^(?:reference )?solution(?:\s+(\d+))?(?:\s*[-–—:.]|\s*$)/i.exec(title) ??
                /^exercise\s+(\d+)\s+(?:reference )?solution(?:\s*[-–—:.]|\s*$)/i.exec(title),
            written: !!code?.trim(),
        }))
        .filter(({ match }) => match);

    const exampleCount = examples.length - solutions.length;
    const solutionCount = solutions.filter(({ written }) => written).length;
    const matched = new Set(solutions.filter(({ written }) => written).map(({ match }) => Number(match[1] ?? 1)));
    counts.examples += exampleCount;
    counts.runnableExamples += examples.filter(({ runnable }) => runnable).length;
    counts.exercises += exercises;
    counts.solutions += solutionCount;
    counts.inlineQuizQuestions += node.quiz?.length ?? 0;

    const { minExamples, minExercises, maxExercises, requireSolutions } = settings.coverage;
    if (exampleCount < minExamples) findings.examples.push(node.id);
    if (exercises < minExercises || exercises > maxExercises) findings.exercises.push(node.id);
    if (
        requireSolutions &&
        (solutionCount !== exercises ||
            solutions.length !== solutionCount ||
            matched.size !== exercises ||
            [...matched].some((number) => number < 1 || number > exercises))
    ) {
        findings.solutions.push(node.id);
    }

    const fences = [node.explanation, ...(node.pitfalls ?? []), exercise.prompt, ...(exercise.hints ?? [])];
    if (fences.some((field) => field && (field.match(/^[ \t]*(?:`{3,}|~{3,})/gm)?.length ?? 0) % 2 === 1)) {
        findings.possibleUnpairedFences.push(node.id);
    }
}

function readModule(dir, module, settings, position, practiceIds) {
    const counts = totals();
    const buckets = {};

    const findings = {
        introductions: [],
        examples: [],
        exercises: [],
        solutions: [],
        visuals: [],
        possibleUnpairedFences: [],
    };

    const ids = new Set([`content:${module.id}`, ...practiceIds]);

    for (const lesson of module.lessons) {
        ids.add(`content:${lesson.id}`);
        for (const topic of lesson.topics) ids.add(`content:${topic.id}`);
    }

    if (module.contentFile) {
        walk(readJson(path.join(dir, module.contentFile)), (node) => {
            ids.add(`content:${node.id}`);
            if (node.level !== "module") counts[`${node.level}s`]++;

            for (const { type } of node.visuals ?? []) {
                counts.visuals++;
                if (visualTypes.includes(type)) counts[type]++;
            }

            if (
                settings.coverage.requireIntroductions &&
                !module.outlineOnly &&
                ["module", "lesson", "topic"].includes(node.level) &&
                (!node.introduction?.trim() || /^coming soon[.!]?$/i.test(node.introduction.trim()))
            ) {
                findings.introductions.push(node.id);
            }

            if (node.level !== "subsection" || module.outlineOnly) return;
            if ((node.visuals?.length ?? 0) < settings.coverage.minSubsectionVisuals) findings.visuals.push(node.id);
            for (const question of node.quiz ?? []) ids.add(`inline-quiz:${question.id}`);
            countSubsection(node, settings, counts, buckets, findings);
        });
    }

    if (module.quizFile) {
        const { quizzes } = readJson(path.join(dir, module.quizFile));
        counts.quizzes = quizzes.length;
        for (const quiz of quizzes) {
            ids.add(`quiz:${quiz.id}`);
            counts.quizQuestions += quiz.questions.length;
            for (const question of quiz.questions) ids.add(`quiz-question:${question.id}`);
        }
    }

    if (module.interviewFile) {
        const { questions } = readJson(path.join(dir, module.interviewFile));
        counts.interviewQuestions = questions.length;
        for (const question of questions) {
            ids.add(`interview-question:${question.id}`);
            counts.interviewFollowUps += question.followUps?.length ?? 0;
        }
    }

    return {
        id: module.id,
        position,
        title: module.title,
        contentStatus: !module.contentFile ? "missing" : module.outlineOnly ? "outline" : "written",
        counts,
        buckets,
        findings,
        ids: [...ids].sort(),
    };
}

function getPracticeIds(dir) {
    const file = path.join(dir, "../../practices", `${path.basename(dir)}.json`);
    const byModule = new Map();
    let store;
    try {
        store = readJson(file);
    } catch (error) {
        if (error.code === "ENOENT") return byModule;
        throw error;
    }
    for (const subject of store.subjects) {
        const moduleId = subject.page.split(".")[0];
        if (!byModule.has(moduleId)) byModule.set(moduleId, []);
        byModule.get(moduleId).push(...subject.practices.map(({ id }) => `practice:${id}`));
    }
    return byModule;
}

export function summarize(modules, wordMeasure, target) {
    const counts = totals();
    const buckets = {};

    for (const module of modules) {
        for (const key of metricKeys) counts[key] += module.counts[key];

        for (const [bucket, words] of Object.entries(module.buckets)) {
            const result = (buckets[bucket] ??= { proseWords: 0, instructionalWords: 0 });
            result.proseWords += words.proseWords;
            result.instructionalWords += words.instructionalWords;
        }
    }

    const measuredWords = target?.bucket ? (buckets[target.bucket]?.[wordMeasure] ?? 0) : counts[wordMeasure];
    return { counts, buckets, measuredWords };
}

export function readMetrics(tutorial, selected, { includeWhole = false } = {}) {
    const settings = getSettings(tutorial);
    const { entry, dir, modules } = getTutorial(tutorial);
    const scoped = selectModules(modules, selected);
    const practiceIds = getPracticeIds(dir);

    const measured = (includeWhole ? modules : scoped).map((module) =>
        readModule(dir, module, settings, modules.indexOf(module) + 1, practiceIds.get(module.id) ?? []),
    );

    const wordMeasure = settings.words.measure;
    const target = settings.target;

    const scope = measured
        .filter((module) => scoped.some(({ id }) => id === module.id))
        .map((module) => ({
            ...module,
            measuredWords: target?.bucket ? (module.buckets[target.bucket]?.[wordMeasure] ?? 0) : module.counts[wordMeasure],
            targetWords: target?.moduleTargets?.[module.id],
        }));

    const tutorialTotals = includeWhole || !selected.length ? summarize(measured, wordMeasure, target) : undefined;
    const targetModules = target?.modules ? measured.filter(({ id }) => target.modules.includes(id)) : measured;

    const progress =
        target?.preferred && tutorialTotals
            ? { ...target, words: summarize(targetModules, wordMeasure, target).measuredWords }
            : undefined;

    return {
        tutorial,
        title: entry.title,
        wordProfile: settings.wordProfile,
        wordMeasure,
        measurement: settings.measurement,
        selected: selected.length ? scope.map(({ id }) => id) : [],
        scopeTotals: summarize(scope, wordMeasure, target),
        tutorialTotals,
        progress,
        checkpoints: settings.checkpoints ?? [],
        modules: scope,
    };
}
