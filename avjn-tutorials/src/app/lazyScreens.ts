import { lazy } from "react";

// Only the screen the address names is loaded. index.html asks for the lessons' files at once (vite.config.ts).
export const App = lazy(() => import("../App"));
export const HomePage = lazy(async () => ({ default: (await import("../features/home/HomePage")).HomePage }));
