// Unit tests only. Kept apart from vite.config.ts, so tests don't run its build plugins (which write files) and nothing
// here reaches the built site.
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
    plugins: [react()],
    define: {
        __APP_VERSION__: JSON.stringify("test"),
        __BUILD_TIME__: JSON.stringify("2026-01-01T00:00:00Z"),
        __CONTENT_HASHES__: JSON.stringify({ "csharp-v2": "a", claude: "b", "react-v2": "c" }),
        __CONTENT_FILES__: JSON.stringify({
            "csharp-v2": { "public/content/csharp-v2/lessons/module-01.json": "1" },
            claude: { "public/content/claude/lessons/module-01.json": "1" },
            "react-v2": {},
        }),
    },
    test: {
        environment: "jsdom",
        include: ["src/**/*.test.{ts,tsx}"],
        setupFiles: ["src/test/setup.ts"],
        restoreMocks: true,
        coverage: {
            // Every source file, not only those a test loads, or the number comes out too high.
            include: ["src/**/*.{ts,tsx}"],
            exclude: ["src/test/**", "src/**/*.test.{ts,tsx}", "src/**/*.d.ts"],
            reporter: ["text", "text-summary", "html"],
        },
    },
});
