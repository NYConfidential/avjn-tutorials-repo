/** A module's lessons from the API. Loaded only when the reader chose the API, so the first screen doesn't carry it. */
import { fetchJson } from "../../app/content";
import { loadModuleFromApi } from "../../app/data/api";
import type { ModuleContent } from "../../types/lesson";

/** From the API, or from the file if the API fails, takes too long, or has no content for the module. */
export async function loadModule(moduleId: string, file: string): Promise<ModuleContent> {
    try {
        const content = await loadModuleFromApi(moduleId);

        if (content.id !== moduleId || !Array.isArray(content.children)) {
            throw new Error(`The API's answer isn't module ${moduleId}`);
        }

        return content;
    } catch (error) {
        console.warn(`Could not load module ${moduleId} from the API`, error);
        return fetchJson<ModuleContent>(file);
    }
}
