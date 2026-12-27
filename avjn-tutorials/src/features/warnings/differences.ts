import type { Curriculum } from "../../types/curriculum";

type Files = Record<string, string>;
type State = "changed" | "new" | "removed";

/** What the database is missing from one tutorial's files, a line for each module or shared file. */
export function differences(id: string, files: Files, database: Files, curriculum: Curriculum): string[] {
    const folder = `public/content/${id}/`;

    const changed = new Map<string, State>(
        Object.keys({ ...database, ...files })
            .filter((path) => files[path] !== database[path])
            .sort()
            .map((path) => [path, !(path in database) ? "new" : !(path in files) ? "removed" : "changed"]),
    );

    const lines: string[] = [];

    /** Takes a file off the list, saying what happened to it under the name given. */
    function take(path: string, name: string): string | null {
        const state = changed.get(path);
        changed.delete(path);
        return state ? `${name} ${state}` : null;
    }

    const course = [
        take("src/app/tutorials.json", "Tutorial list"),
        take(`${folder}curriculum.json`, "Course outline"),
        take(`${folder}types.json`, "Type definitions"),
        take(`${folder}descriptions.json`, "Type descriptions"),
    ].filter(Boolean);

    for (const module of curriculum.modules) {
        const parts = [
            [module.contentFile, "lesson"],
            [module.quizFile, "quiz"],
            [module.interviewFile, "interview"],
        ].flatMap(([file, name]) => (file ? (take(folder + file, name!) ?? []) : []));

        if (parts.length > 0) {
            lines.push(`${module.order}. ${module.title}: ${parts.join(", ")}`);
        }
    }

    // What no module names any more, such as a removed module's files.
    const rest = [...changed].map(([path, state]) => `${path.replace(folder, "")} ${state}`);

    return [...course.map(String), ...lines, ...rest];
}
