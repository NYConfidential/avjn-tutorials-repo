import { useAppSelector } from "../../app/hooks";
import { buildMatcher } from "./matcher";

/** What is being searched for on the open page, when this text holds a match; otherwise nothing. */
export function useFoundOnPage(text: string, area: "code" | "types"): string {
    return useAppSelector((state) => {
        const { open, scope, query, options } = state.search;

        if (!open || scope !== "page" || !text || !(area === "code" ? options.code : options.areas.types)) {
            return "";
        }

        try {
            return buildMatcher(query, options)?.test(text) ? query.trim() : "";
        } catch {
            return "";
        }
    });
}
