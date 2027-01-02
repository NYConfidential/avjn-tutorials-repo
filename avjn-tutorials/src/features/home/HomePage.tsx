import "./home.css";
import { retiredTutorialName, tutorialUrl } from "../../app/tutorials";
import { StatusMessage } from "../../components/StatusMessage";
import { Tag } from "../../components/Tag";
import { UpdateBar } from "../../components/UpdateBar";
import { OptionsButton } from "../options/OptionsButton";
import { useApplyFontSettings } from "../settings/useApplyFontSettings";
import { SourceSwitch } from "./SourceSwitch";
import { type ListSource, useTutorialList } from "./useTutorialList";
import { lazy, Suspense } from "react";

// The check and its window load after the first screen.
const Warnings = lazy(async () => ({ default: (await import("../warnings/Warnings")).Warnings }));
const CardWarning = lazy(async () => ({ default: (await import("../warnings/Warnings")).CardWarning }));

/** What the page says about the list; nothing once it has arrived, from the files or the API. */
const SOURCE_NOTES: Record<Exclude<ListSource, "files" | "api">, string> = {
    "asking-api": "Asking the API for this list. The files' list shows until it answers.",
    "api-failed": "The API didn't answer, so this list is from the files.",
};

/** The front page: pick a tutorial. */
export function HomePage() {
    useApplyFontSettings();
    const { tutorials, source, useApi, setUseApi } = useTutorialList();

    return (
        <Tag name="HomePage">
            <div className="app">
                <UpdateBar />
                <Tag name="Header">
                    <header className="app-header home-header">
                        <h1>
                            <span>Tutorials</span>
                            <Suspense>
                                <Warnings />
                            </Suspense>
                        </h1>
                        <nav className="app-header-links" aria-label="App">
                            <SourceSwitch useApi={useApi} onChange={setUseApi} />
                            <OptionsButton />
                        </nav>
                    </header>
                </Tag>
                <main className="home">
                    {retiredTutorialName && (
                        <StatusMessage>
                            This link opens a retired edition of {retiredTutorialName}. Choose a current tutorial below.
                        </StatusMessage>
                    )}
                    {source !== "files" && source !== "api" && (
                        <StatusMessage tone={source === "api-failed" ? "error" : "info"}>{SOURCE_NOTES[source]}</StatusMessage>
                    )}
                    <ul className="tutorial-list">
                        {tutorials.map(({ id, title, description }) => (
                            <li key={id}>
                                <Tag name="TutorialSelection">
                                    <details className="tutorial-selection">
                                        <summary className="tutorial-selection-title">{title}</summary>
                                        <div className="tutorial-selection-body">
                                            <p>{description}</p>
                                            <div className="tutorial-selection-actions">
                                                <a className="link-button" href={tutorialUrl(id)}>
                                                    Open {title}
                                                </a>
                                                <Suspense>
                                                    <CardWarning id={id} />
                                                </Suspense>
                                            </div>
                                        </div>
                                    </details>
                                </Tag>
                            </li>
                        ))}
                    </ul>
                </main>
            </div>
        </Tag>
    );
}
