import "./home.css";
import { tutorialUrl } from "../../app/tutorials";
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

/** What the page says about the list; nothing in the usual case, the files. */
const SOURCE_NOTES: Record<Exclude<ListSource, "files">, string> = {
    "asking-api": "Asking the API for this list. The first time can take a minute or two.",
    api: "This list came from the database, through the API.",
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
                    {source !== "files" && (
                        <StatusMessage tone={source === "api-failed" ? "error" : "info"}>{SOURCE_NOTES[source]}</StatusMessage>
                    )}
                    <ul className="tutorial-list">
                        {tutorials.map(({ id, title, description }) => (
                            <li key={id}>
                                <Tag name="TutorialCard">
                                    <a className="tutorial-card" href={tutorialUrl(id)}>
                                        <span className="tutorial-card-title">{title}</span>
                                        <span className="tutorial-card-text">{description}</span>
                                    </a>
                                </Tag>
                                <Suspense>
                                    <CardWarning id={id} />
                                </Suspense>
                            </li>
                        ))}
                    </ul>
                </main>
            </div>
        </Tag>
    );
}
