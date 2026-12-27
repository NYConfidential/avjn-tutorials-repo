import { fetchJson } from "../content";
import { loadPartFromApi } from "./api";

/** The API's name for what a file holds: "lessons/module-02.json" is "lessons/2", and "types.json" is "types". */
function partFor(file: string): { part: string; moduleId: string | null } {
    const module = /^(lessons|quizzes|interview)\/module-(\d+)\.json$/.exec(file);

    if (!module) {
        return { part: file.replace(/\.json$/, ""), moduleId: null };
    }

    const moduleId = String(Number(module[2]));
    return { part: `${module[1]}/${moduleId}`, moduleId };
}

/** Whether an answer is what was asked for: a module's part names its module and holds its list. */
function fits(answer: unknown, part: string, moduleId: string | null): boolean {
    if (typeof answer !== "object" || answer === null || Array.isArray(answer)) {
        return false;
    }

    if (moduleId === null) {
        return true;
    }

    const { id, moduleId: named, children, quizzes, questions } = answer as Record<string, unknown>;

    if (part.startsWith("lessons/")) {
        return id === moduleId && Array.isArray(children);
    }

    return named === moduleId && Array.isArray(part.startsWith("quizzes/") ? quizzes : questions);
}

/**
 * From the API, or from the file if the API fails, takes too long, or has nothing for it. A module's part that came
 * from the file is marked `fromFiles`, so that its page can say so.
 */
export async function fetchFromApi<T>(file: string): Promise<T> {
    const { part, moduleId } = partFor(file);

    try {
        const answer = await loadPartFromApi<T>(part);

        if (!fits(answer, part, moduleId)) {
            throw new Error(`The API's answer isn't ${part}`);
        }

        return answer;
    } catch (error) {
        console.warn(`Could not load ${part} from the API`, error);
        const content = await fetchJson<T>(file);
        return moduleId === null ? content : { ...content, fromFiles: true };
    }
}
