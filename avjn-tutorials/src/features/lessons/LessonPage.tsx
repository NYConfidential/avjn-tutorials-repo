import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { scrollToTop } from "../../app/screen";
import { breakable } from "../../components/breakable";
import { StatusMessage } from "../../components/StatusMessage";
import { Tag } from "../../components/Tag";
import type { ContentNode, TypeDeclaration } from "../../types/lesson";
import { hasTopicPractice } from "../assessments/hasTopicPractice";
import { SectionPractice } from "../assessments/SectionPractice";
import { TopicPractice } from "../assessments/TopicPractice";
import { useTopicPractice } from "../assessments/useTopicPractice";
import { fetchModuleContent, findNode, selectModuleEntry } from "../content/lessonsSlice";
import { nodeSelected, selectSelectedPage } from "../curriculum/curriculumSlice";
import { restoreScroll } from "../navigation/scrollPosition";
import { anchorElementId, showDeepLinkTarget } from "../outline/deepLinks";
import { LevelLabel } from "../outline/LevelLabel";
import { levelPath } from "../outline/levelLabels";
import { useModuleNumbers } from "../outline/useModuleNumbers";
import { usePractices } from "../practices/usePractices";
import { TutorialVisuals } from "../visuals/TutorialVisuals";
import { Introduction } from "./Introduction";
import { LessonOverview, ModuleOverview } from "./LessonOverview";
import { ModuleLoading } from "./ModuleLoading";
import { SubsectionView } from "./SubsectionView";
import { topicTypes } from "./topicTypes.ts";
import { TopicTypes } from "./TopicTypes.tsx";
import { useKeepPlace } from "./useKeepPlace";
import { useScrollSpy } from "./useScrollSpy";
import { lazy, Suspense, useDeferredValue, useEffect, useRef } from "react";

// Loaded apart from the first screen's script, which is at its limit; it stands at the end of the page.
const PageNav = lazy(async () => ({ default: (await import("./PageNav")).PageNav }));

const SubjectPractices = lazy(async () => ({
    default: (await import("../practices/SubjectPractices")).SubjectPractices,
}));

interface NodeProps {
    node: ContentNode;
    /** The types listed at the top of the topic's page. */
    types: TypeDeclaration[];
    onPick: () => void;
}

function NodeView({ node, types, onPick }: NodeProps) {
    if (node.level === "subsection") {
        return <SubsectionView node={node} topicTypes={types} onPick={onPick} />;
    }

    return (
        <Tag name="NodeView">
            <section className={`node node-${node.level}`} id={node.id}>
                <Tag name="Heading">
                    <h3 className="level-head">
                        <LevelLabel id={node.id} reveal counted />{" "}
                        <Tag name="TitleButton">
                            <button
                                type="button"
                                className="head-title"
                                title="Scroll this section to the top"
                                onClick={(event) => event.currentTarget.closest("section")?.scrollIntoView({ block: "start" })}
                            >
                                {breakable(node.title)}
                            </button>
                        </Tag>
                    </h3>
                </Tag>
                {node.level === "section" && <TutorialVisuals visuals={node.visuals} />}
                {node.children.map((child) => (
                    <NodeView key={child.id} node={child} types={types} onPick={onPick} />
                ))}
            </section>
        </Tag>
    );
}

/** A lesson's overview page or a topic's page. */
export function LessonPage({ onPick, openMenu }: { onPick: () => void; openMenu: (open: boolean) => void }) {
    const dispatch = useAppDispatch();
    const displayId = useModuleNumbers();
    const selected = useAppSelector(selectSelectedPage);
    const loaded = useAppSelector((state) => (selected ? selectModuleEntry(state, selected.module.id) : undefined));
    // A module that has just arrived is rendered in slices, so that building its first page doesn't freeze the phone.
    const rendered = useDeferredValue(loaded);
    const entry = rendered === loaded ? loaded : undefined;
    const selectedNodeId = useAppSelector((state) => state.curriculum.selectedNodeId);
    const navigationCount = useAppSelector((state) => state.curriculum.navigationCount);
    const restore = useAppSelector((state) => state.curriculum.restore);
    const keptAt = useAppSelector((state) => state.curriculum.keptAt);
    const pageRef = useRef<HTMLDivElement>(null);
    const subjects = usePractices();
    // A module's page lists its lessons from the outline, so it needn't wait for the module's content.
    const ready = selected?.lesson === null || selected?.module.contentFile === null || entry?.status === "succeeded";
    const practice = useTopicPractice(selected?.topic && hasTopicPractice(selected.module) ? selected.module : null);
    // A place inside the quizzes or interview questions, or the way back to one, has to wait for their files.
    const waiting = !practice.settled && (restore !== null || /quizzes|interview/.test(selectedNodeId ?? ""));

    useScrollSpy(pageRef, selected?.id ?? null, ready, navigationCount);
    useKeepPlace(pageRef);

    useEffect(() => {
        if (selected) {
            dispatch(fetchModuleContent(selected.module));
        }
    }, [dispatch, selected]);

    // After each pick, show the picked item: a page from its top, anything below its title at its heading.
    // Back and Forward return to where the reader had scrolled instead.
    useEffect(() => {
        const page = pageRef.current;

        if (!ready || waiting || !page || !selectedNodeId || keptAt === navigationCount) {
            return;
        }

        const restoring = restore && restoreScroll(restore);

        if (restoring) {
            return restoring;
        }

        const target = selectedNodeId !== selected?.id ? document.getElementById(anchorElementId(selectedNodeId)) : null;

        if (target) {
            // A deep link points at an example or question: ring it briefly so the eye finds it.
            if (!target.matches(".node, .subsection")) {
                return showDeepLinkTarget(target);
            }

            target.scrollIntoView({ block: "start" });
        } else {
            scrollToTop(page.closest("main"));
        }
    }, [ready, waiting, selected, selectedNodeId, navigationCount, restore, keptAt]);

    // With no page to show, as after an old link, the list to pick from has to be there. It opens once for each such
    // place, so the reader can still close it.
    const nowhere = !selected;

    useEffect(() => {
        if (nowhere) {
            openMenu(true);
        }
    }, [nowhere, navigationCount, openMenu]);

    if (!selected) {
        return null;
    }

    const { id, module, lesson, topic } = selected;

    // A link on the page, so Back returns here rather than to the menu.
    function open(pageId: string) {
        dispatch(nodeSelected(pageId));
        onPick();
    }

    if (!lesson) {
        return (
            <Tag name="LessonPage">
                <div className="lesson-page" ref={pageRef}>
                    <Tag name="Heading">
                        <h2 className="level-head">
                            <LevelLabel id={id} reveal /> <span>{breakable(module.title)}</span>
                        </h2>
                    </Tag>
                    {module.contentFile === null && <StatusMessage>This module's content hasn't been written yet.</StatusMessage>}
                    <Introduction text={entry?.content?.introduction} />
                    <ModuleOverview module={module} onPick={onPick} />
                </div>
            </Tag>
        );
    }

    const title = (
        <>
            <Tag name="Breadcrumb">
                <p className="breadcrumb level-head">
                    <LevelLabel id={module.id} reveal />{" "}
                    <Tag name="TitleButton">
                        <button
                            type="button"
                            className="head-title"
                            title="Back to the module's lessons"
                            onClick={() => open(module.id)}
                        >
                            {breakable(module.title)}
                        </button>
                    </Tag>
                </p>
            </Tag>
            {topic && (
                <Tag name="Breadcrumb">
                    <p className="breadcrumb level-head">
                        <LevelLabel id={lesson.id} reveal />{" "}
                        <Tag name="TitleButton">
                            <button
                                type="button"
                                className="head-title"
                                title="Open the lesson page"
                                onClick={() => open(lesson.id)}
                            >
                                {breakable(lesson.title)}
                            </button>
                        </Tag>
                    </p>
                </Tag>
            )}
            <Tag name="Heading">
                <h2 className="level-head">
                    <LevelLabel id={id} reveal />{" "}
                    {topic ? (
                        <span>{breakable(selected.title)}</span>
                    ) : (
                        <Tag name="TitleButton">
                            <button
                                type="button"
                                className="head-title"
                                title="Back to the module's lessons"
                                onClick={() => open(module.id)}
                            >
                                {breakable(selected.title)}
                            </button>
                        </Tag>
                    )}
                </h2>
            </Tag>
        </>
    );

    if (module.contentFile === null) {
        return (
            <Tag name="LessonPage">
                <div className="lesson-page" ref={pageRef}>
                    {title}
                    <StatusMessage>This module's content hasn't been written yet.</StatusMessage>
                    <Suspense>
                        <PageNav current={selected} onPick={onPick} />
                    </Suspense>
                </div>
            </Tag>
        );
    }

    if (!entry || entry.status === "loading" || entry.status === "idle") {
        return <ModuleLoading key={module.id} title={module.title} />;
    }

    if (entry.status === "failed" || !entry.content) {
        return <StatusMessage tone="error">{entry.error}</StatusMessage>;
    }

    const node = findNode(entry.content, id);

    if (!node || node.level === "subsection") {
        return (
            <StatusMessage tone="error">
                {topic ? "Topic" : "Lesson"} {levelPath(displayId(id))} is missing from {module.contentFile}.
            </StatusMessage>
        );
    }

    const types = topic ? topicTypes(node) : [];
    // A subject's page lists its practices in place of sections of its own.
    const subject = topic ? subjects.find(({ page }) => page === id) : undefined;

    return (
        <Tag name="LessonPage">
            <div className="lesson-page" ref={pageRef}>
                {title}
                {entry.content.fromFiles && (
                    <StatusMessage tone="error">The API didn't answer, so this lesson is from the files.</StatusMessage>
                )}
                <Introduction text={node.introduction} />
                {subject ? (
                    <Suspense>
                        <SubjectPractices practices={subject.practices} />
                    </Suspense>
                ) : topic ? (
                    <>
                        <SectionPractice id={id} />
                        <TopicTypes key={`types-${id}`} topic={node} />
                        {node.children.map((child) => (
                            <NodeView key={child.id} node={child} types={types} onPick={onPick} />
                        ))}
                        {hasTopicPractice(module) && (
                            <TopicPractice key={id} module={module} topicId={id} topicTitle={selected.title} />
                        )}
                    </>
                ) : (
                    <LessonOverview lesson={lesson} onPick={onPick} />
                )}
                <Suspense>
                    <PageNav current={selected} onPick={onPick} />
                </Suspense>
                <div className="lesson-end" aria-hidden="true" />
            </div>
        </Tag>
    );
}
