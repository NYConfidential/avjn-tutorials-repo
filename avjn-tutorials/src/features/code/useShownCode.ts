import type { CodeExample } from "../../types/lesson";
import { useCodeAtWidth, useOptionsCodeWidth } from "./codeWidths";

/** The code as formatted for the width chosen in Options > Code, with where its width line stands. */
export function useShownCode(given: CodeExample) {
    // Only C# is laid out again for another width, so only a C# box has a width line.
    const isCSharp = given.language === "csharp" || given.language === "";
    // Discuss with Claude still sends the code as written.
    const width = useOptionsCodeWidth();
    const code = useCodeAtWidth(given.code, width);
    const example = { ...given, code };
    return { example, width, guide: isCSharp ? width : null };
}
