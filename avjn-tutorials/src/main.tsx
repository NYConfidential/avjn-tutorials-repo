import "./index.css";
import "./forms.css";
import "./App.css";
import { App, HomePage } from "./app/lazyScreens";
import { store } from "./app/store";
import { onFrontPage, tutorial } from "./app/tutorials";
import { watchForUpdate } from "./app/updateCheck";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LoadFailed } from "./components/LoadFailed";
import { applyTheme } from "./features/settings/theme";
import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";

document.title = onFrontPage ? "AVJN Tutorials" : tutorial.title;
watchForUpdate();
// Before the first render, so a chosen theme doesn't show the other one first.
applyTheme(store.getState().fontSettings.current.theme)();

// The owner's default colors, for a device that picked none of its own; after the first screen, as the frames are.
void import("./components/headerColor/sharedThemes").then((themes) => themes.followGlobal(store));

// The frames around buttons are decoration, so they load after the first screen's own styles.
void import("./components/buttonFrames.css");

// After a new deploy, a part of the app that was not loaded yet is gone from the server: load the new version instead.
// Once only, so that a device that is offline isn't reloaded over and over.
window.addEventListener("vite:preloadError", () => {
    if (!sessionStorage.getItem("tutorial:reloaded")) {
        sessionStorage.setItem("tutorial:reloaded", "1");
        window.location.reload();
    }
});

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <ErrorBoundary fallback={<LoadFailed />}>
            <Provider store={store}>
                <Suspense>{onFrontPage ? <HomePage /> : <App />}</Suspense>
            </Provider>
        </ErrorBoundary>
    </StrictMode>,
);
