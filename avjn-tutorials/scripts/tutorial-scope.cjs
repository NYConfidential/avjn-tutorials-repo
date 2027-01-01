const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");

const tutorials = require("../src/app/tutorials.json");
const contentRoot = path.join(__dirname, "..", "public", "content");

function readJson(file) {
    return JSON.parse(fs.readFileSync(file, "utf8"));
}

function getTutorial(id) {
    const entry = tutorials.find((tutorial) => tutorial.id === id);
    if (!entry) throw new Error(`Unknown tutorial "${id}". Use npm run tutorial -- list.`);
    const dir = path.join(contentRoot, id);
    return { entry, dir, modules: readJson(path.join(dir, "curriculum.json")).modules };
}

function selectModules(modules, requested = []) {
    for (const id of requested) {
        if (!modules.some((module) => module.id === id)) throw new Error(`Unknown stable module ID "${id}".`);
    }
    return requested.length ? modules.filter((module) => requested.includes(module.id)) : modules;
}

function validationOptions(args) {
    const { values } = parseArgs({
        args,
        options: {
            tutorial: { type: "string" },
            module: { type: "string", multiple: true, default: [] },
            json: { type: "boolean", default: false },
        },
    });

    if (values.module.length && !values.tutorial) throw new Error("--module requires --tutorial.");
    if (values.tutorial) selectModules(getTutorial(values.tutorial).modules, values.module);
    return values;
}

module.exports = { contentRoot, getTutorial, readJson, selectModules, tutorials, validationOptions };
