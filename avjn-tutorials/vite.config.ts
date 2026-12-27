import { contentFiles, contentHashes } from "./scripts/content-hash.mjs";
import { writeUpdateHistory } from "./scripts/update-history.mjs";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { execSync } from "node:child_process";
import { defineConfig, type Plugin } from "vite";

/** Runs a git command, or returns undefined where git or the history is missing. */
function git(args: string): string | undefined {
    try {
        return (
            execSync(`git ${args}`, { stdio: ["ignore", "pipe", "ignore"] })
                .toString()
                .trim() || undefined
        );
    } catch {
        return undefined;
    }
}

// The version shown under the header: the commit count, which goes up with every change, and the short commit hash.
// The deploy workflow passes APP_VERSION in, because the Azure build may run without the git history.
const appVersion =
    process.env.APP_VERSION ||
    (() => {
        const count = git("rev-list --count HEAD");
        const hash = git("rev-parse --short HEAD");
        return count && hash ? `v${count} · ${hash}` : "dev";
    })();

// When this build was made, in UTC; the page shows it in the reader's own time zone.
const buildTime = process.env.APP_BUILD_TIME || new Date().toISOString();

/** Writes version.json beside the built page, which an open page reads to learn that a newer version is deployed. */
function versionFile(): Plugin {
    return {
        name: "version-file",
        apply: "build",
        generateBundle() {
            this.emitFile({
                type: "asset",
                fileName: "version.json",
                source: JSON.stringify({ build: `${appVersion} ${buildTime}` }),
            });
        },
    };
}

/** Writes public/history.json, the Options window's "Update history" list, before a build or the dev server. */
function updateHistory(): Plugin {
    return { name: "update-history", buildStart: () => writeUpdateHistory() };
}

/**
 * The lessons' script loads apart from the front page's. A tutorial's address asks for it along with the first script,
 * rather than after that one has run, so that a lesson doesn't wait twice. The test is that of app/tutorials.ts.
 */
function preloadLessons(): Plugin {
    return {
        name: "preload-lessons",
        apply: "build",
        transformIndexHtml: {
            order: "post",
            handler(_html, { bundle }) {
                const chunks = Object.values(bundle ?? {}).filter((file) => file.type === "chunk");
                const app = chunks.find((chunk) => chunk.facadeModuleId?.endsWith("/src/App.tsx"));

                if (!app) {
                    throw new Error("preload-lessons: the build has no chunk for App.tsx");
                }

                const entries = chunks.filter((chunk) => chunk.isEntry).map((chunk) => chunk.fileName);
                const needed = [app.fileName, ...app.imports.filter((file) => !entries.includes(file))];

                const styles = chunks
                    .filter((chunk) => needed.includes(chunk.fileName))
                    .flatMap((chunk) => [...(chunk.viteMetadata?.importedCss ?? [])]);

                const links = [
                    ...needed.map((file) => ({ rel: "modulepreload", crossOrigin: "", href: `/${file}` })),
                    ...styles.map((file) => ({ rel: "preload", as: "style", crossOrigin: "", href: `/${file}` })),
                ];

                return [
                    {
                        tag: "script",
                        injectTo: "head",
                        children: `if (/[?&]tutorial=/.test(location.search) || location.hash.startsWith("#/")) for (const link of ${JSON.stringify(links)}) document.head.append(Object.assign(document.createElement("link"), link));`,
                    },
                ];
            },
        },
    };
}

// https://vite.dev/config/
export default defineConfig({
    devtools: {
        // Remove this `apply` property to enable devtools for build as well
        apply: "serve",
    },
    define: {
        __APP_VERSION__: JSON.stringify(appVersion),
        __BUILD_TIME__: JSON.stringify(buildTime),
        __CONTENT_HASHES__: JSON.stringify(contentHashes()),
        // Used only by the list of differences, which loads when it is opened.
        __CONTENT_FILES__: JSON.stringify(contentFiles()),
    },
    plugins: [react(), tailwindcss(), versionFile(), updateHistory(), preloadLessons()],
    // Keeps real function and component names in the built site, so React's developer tools can show them.
    build: { rolldownOptions: { output: { keepNames: true } } },
    server: {
        port: 5173,
        strictPort: true,
        open: false,
        // The Instructions tab reads the repository's shared rules, one folder above the app.
        fs: { allow: [".", "../CLAUDE.md"] },
    },
});
