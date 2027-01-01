import { useAppDispatch, useAppSelector } from "./app/hooks";
import { isStacked, onStackedChange } from "./app/screen";
import { tutorial, tutorialUrl } from "./app/tutorials";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LoadFailed } from "./components/LoadFailed";
import { StatusMessage } from "./components/StatusMessage";
import { Tag } from "./components/Tag";
import { UpdateBar } from "./components/UpdateBar";
import { HeaderSource } from "./features/content/HeaderSource";
import { CurriculumTree } from "./features/curriculum/CurriculumTree";
import { useCurriculum } from "./features/curriculum/useCurriculum";
import { useSidebarOpen, useSidebarWidth } from "./features/layout/useSidebarWidth";
import { LessonPage } from "./features/lessons/LessonPage";
import { menuClosed, menuOpening } from "./features/navigation/history";
import { useNavigationHistory } from "./features/navigation/useNavigationHistory";
import { OptionsButton } from "./features/options/OptionsButton";
import { RefBack } from "./features/refs/RefBack";
import {
    elsewhereOpened,
    queryChanged,
    SEARCH_INPUT_ID,
    searchClosed,
    searchOpened,
    type SearchScope,
} from "./features/search/searchSlice";
import { PageSearchSlot } from "./features/search/SearchSlot";
import { useResultsOnReturn } from "./features/search/useResultsOnReturn";
import { useApplyFontSettings } from "./features/settings/useApplyFontSettings";
import type { CSSProperties } from "react";
import { lazy, Suspense, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

// Loaded apart from the first screen's script, which is at its limit.
// The Quizzes and Interview Questions pages load when first opened, to keep the first screen small.
const AssessmentPage = lazy(async () => ({
    default: (await import("./features/assessments/AssessmentPage")).AssessmentPage,
}));

const SelectionSearch = lazy(async () => ({
    default: (await import("./features/search/SelectionSearch")).SelectionSearch,
}));

const HeaderMore = lazy(() => import("./features/layout/HeaderMore"));

const Splitter = lazy(async () => ({ default: (await import("./features/layout/Splitter")).Splitter }));

function App() {
    const dispatch = useAppDispatch();
    const { data, status, error, loadingText, sourceNote } = useCurriculum();
    const [sidebarWidth, setSidebarWidth] = useSidebarWidth();
    const [sidebarOpen, setSidebarOpen] = useSidebarOpen();
    const showingAssessment = useAppSelector((state) => state.curriculum.selectedAssessment !== null);
    const searchOpen = useAppSelector((state) => state.search.open);
    const searchingPage = useAppSelector((state) => state.search.open && state.search.scope === "page");
    const pageSelected = useAppSelector((state) => state.curriculum.selectedNodeId !== null);
    const stacked = useSyncExternalStore(onStackedChange, isStacked);
    // With the menu beside the page, each has a search button of its own: "Menu Search" and the header's Search.
    const menuBeside = sidebarOpen && !stacked;
    const searchingAll = searchOpen && !searchingPage;
    const navigationCount = useAppSelector((state) => state.curriculum.navigationCount);
    const revealCount = useAppSelector((state) => state.curriculum.revealCount);
    const [seenReveal, setSeenReveal] = useState(revealCount);

    // A tap on a level badge, or Back on a phone, shows an item in the contents menu, so the menu has to be open.
    if (revealCount !== seenReveal) {
        setSeenReveal(revealCount);

        if (!sidebarOpen) {
            setSidebarOpen(true);
        }
    }

    // Back or Forward from the menu to a lesson on a phone hides the menu, as a pick does.
    const menuLeftCount = useAppSelector((state) => state.curriculum.menuLeftCount);
    const [seenMenuLeft, setSeenMenuLeft] = useState(menuLeftCount);

    if (menuLeftCount !== seenMenuLeft) {
        setSeenMenuLeft(menuLeftCount);
        setSidebarOpen(false);
    }

    useApplyFontSettings();
    useNavigationHistory();
    useResultsOnReturn(sidebarOpen);

    function toggleSidebar() {
        const opening = !sidebarOpen;

        if (opening) {
            menuOpening();
        }

        setSidebarOpen(opening);

        if (!opening) {
            menuClosed();
        }

        // On phones the menu sits above the lesson, so bring it into view at the current item.
        if (opening && isStacked()) {
            requestAnimationFrame(() => {
                const row = document.querySelector(".app-sidebar .tree-row.selected");
                if (row) {
                    row.scrollIntoView({ block: "center" });
                } else {
                    window.scrollTo({ top: 0 });
                }
            });
        }
    }

    // Renders the search and gives its box the keyboard, on a phone with the box at the very top of the screen. A search
    // for given text needs no keyboard, which would cover its matches.
    function openSearch(scope: SearchScope, text?: string) {
        show(searchOpened(scope), scope, text);
    }

    function show(opened: ReturnType<typeof searchOpened | typeof elsewhereOpened>, scope: SearchScope, text?: string) {
        // Rendered at once: phones show the keyboard only for a focus made during the tap.
        flushSync(() => {
            if (scope === "all") {
                setSidebarOpen(true);
            }
            dispatch(opened);

            if (text !== undefined) {
                dispatch(queryChanged(text));
            }
        });

        const input = document.getElementById(SEARCH_INPUT_ID);

        // A box already pinned stays where the reader is; one further down comes to its pinned place.
        if (isStacked()) {
            input?.closest(".searchbox-top")?.scrollIntoView();
        }

        if (text === undefined && opened.type === searchOpened.type) {
            input?.focus({ preventScroll: true });
        }
    }

    function searchInView(): boolean {
        const rect = document.getElementById(SEARCH_INPUT_ID)?.getBoundingClientRect();
        return searchOpen && !!rect && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
    }

    // The button in the header, shown while the menu is beside the page: the whole tutorial's search, in the menu.
    function toggleMenuSearch() {
        if (searchingAll && searchInView()) {
            dispatch(searchClosed());
        } else {
            openSearch("all");
        }
    }

    // Over a lesson, Search looks in that page; over the contents menu, in everything. A second press, with the box in
    // view, closes it.
    function toggleSearch() {
        // Where the menu is stacked above the lesson it is in front while it fills half the screen; wider screens show
        // the lesson beside it.
        const menu = sidebarOpen && isStacked() && document.getElementById("app-sidebar");
        const inFront = menu && menu.getBoundingClientRect().bottom > window.innerHeight / 2;
        // With nothing picked yet, the menu is what the reader is looking at, while it shows.
        const onPage = (pageSelected || showingAssessment || !sidebarOpen) && !inFront;

        // With the menu's search open beside a page, Search moves over to the page rather than closing.
        if (searchInView() && !(menuBeside && searchingAll && onPage)) {
            dispatch(searchClosed());
            return;
        }

        if (!onPage && !sidebarOpen) {
            menuOpening();
        }

        openSearch(onPage ? "page" : "all");
    }

    function searchElsewhere() {
        if (!sidebarOpen) {
            menuOpening();
        }

        // No keyboard: the menu takes the focus and shows its first match.
        (document.activeElement as HTMLElement | null)?.blur();
        show(elsewhereOpened(), "all");
    }

    // "Search in app" on selected text: over a lesson in that page, from the contents menu in everything.
    function searchSelected(text: string, fromMenu: boolean) {
        openSearch(fromMenu ? "all" : "page", text);
    }

    // The page title takes the reader back to the top, with the contents menu open. On phones it opens the header's
    // buttons instead (HeaderMore).
    function goToTop() {
        menuOpening();
        setSidebarOpen(true);

        if (isStacked()) {
            window.scrollTo({ top: 0 });
        }
    }

    // On phones a pick hides the menu, so the lesson starts right under the header.
    function onPick() {
        if (isStacked()) {
            if (document.activeElement?.closest(".app-sidebar")) {
                document.querySelector<HTMLElement>(".sidebar-toggle")?.focus({ preventScroll: true });
            }
            setSidebarOpen(false);
        }
    }

    return (
        <Tag name="App">
            <div className="app">
                <UpdateBar />
                <Tag name="Header">
                    <header className="app-header">
                        <Tag name="SidebarToggle">
                            <button
                                type="button"
                                className="sidebar-toggle"
                                aria-controls="app-sidebar"
                                aria-expanded={sidebarOpen}
                                aria-label="Contents menu"
                                title={sidebarOpen ? "Hide the contents menu" : "Show the contents menu"}
                                onClick={toggleSidebar}
                            >
                                <span className="sidebar-toggle-icon" aria-hidden="true" />
                            </button>
                        </Tag>
                        <div className="app-brand">
                            <h1 className={tutorial.title.length > 18 ? "long-title" : undefined}>
                                <Tag name="TitleButton">
                                    <button
                                        type="button"
                                        className="app-title"
                                        title="Back to the top, with the contents menu"
                                        onClick={goToTop}
                                    >
                                        {tutorial.title} <HeaderSource />
                                    </button>
                                </Tag>
                            </h1>
                            {menuBeside && (
                                <Tag name="MenuSearchButton">
                                    <button
                                        type="button"
                                        className="link-button menu-search-button"
                                        aria-expanded={searchingAll}
                                        onClick={toggleMenuSearch}
                                    >
                                        Menu Search
                                    </button>
                                </Tag>
                            )}
                        </div>
                        <nav className="app-header-links" aria-label="App">
                            <Tag name="HomeLink">
                                <a className="link-button" href={tutorialUrl(null)}>
                                    Home
                                </a>
                            </Tag>
                            <Tag name="SearchButton">
                                <button
                                    type="button"
                                    className="link-button"
                                    aria-expanded={searchingPage || (searchingAll && sidebarOpen && !menuBeside)}
                                    onClick={toggleSearch}
                                >
                                    Search
                                </button>
                            </Tag>
                            <OptionsButton />
                        </nav>
                        <ErrorBoundary>
                            <Suspense>
                                <HeaderMore />
                            </Suspense>
                        </ErrorBoundary>
                    </header>
                </Tag>
                <div
                    className={`app-body${!data && status !== "failed" ? " loading" : ""}`}
                    style={{ "--sidebar-width": `${sidebarWidth}px` } as CSSProperties}
                >
                    <Tag name="Sidebar">
                        <aside className="app-sidebar" id="app-sidebar" hidden={!sidebarOpen}>
                            {status === "failed" && <StatusMessage tone="error">{error}</StatusMessage>}
                            {status === "loading" && <StatusMessage>{loadingText}</StatusMessage>}
                            {sourceNote && (
                                <div className="source-note">
                                    <StatusMessage tone={sourceNote.tone}>{sourceNote.text}</StatusMessage>
                                </div>
                            )}
                            {data && (
                                <ErrorBoundary fallback={<LoadFailed />}>
                                    <CurriculumTree modules={data.modules} onPick={onPick} />
                                </ErrorBoundary>
                            )}
                        </aside>
                    </Tag>
                    {sidebarOpen && (
                        <ErrorBoundary>
                            <Suspense>
                                <Splitter width={sidebarWidth} onResize={setSidebarWidth} controls="app-sidebar" />
                            </Suspense>
                        </ErrorBoundary>
                    )}
                    <Tag name="Main">
                        <main className={`app-main${searchingPage ? " searching-page" : ""}`}>
                            <PageSearchSlot open={searchingPage} onElsewhere={searchElsewhere} />
                            <ErrorBoundary fallback={<LoadFailed />} resetKey={navigationCount}>
                                {showingAssessment ? (
                                    <Suspense>
                                        <AssessmentPage />
                                    </Suspense>
                                ) : !data && (!sidebarOpen || isStacked()) ? (
                                    // Where the menu is hidden, or fills the screen, the page has to say it too.
                                    <StatusMessage tone={status === "failed" ? "error" : "info"}>
                                        {status === "failed" ? error : loadingText}
                                    </StatusMessage>
                                ) : (
                                    <LessonPage onPick={onPick} openMenu={setSidebarOpen} />
                                )}
                            </ErrorBoundary>
                        </main>
                    </Tag>
                </div>
                <RefBack />
                <ErrorBoundary>
                    <Suspense>
                        <SelectionSearch onSearch={searchSelected} />
                    </Suspense>
                </ErrorBoundary>
            </div>
        </Tag>
    );
}

export default App;
