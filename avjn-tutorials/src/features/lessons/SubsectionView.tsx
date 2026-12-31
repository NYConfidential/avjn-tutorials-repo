import "../narration/narration.css";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { tutorial } from "../../app/tutorials";
import { breakable } from "../../components/breakable";
import { Tag } from "../../components/Tag";
import type { SubsectionNode, TypeDeclaration } from "../../types/lesson";
import { useHasTopicPractice } from "../assessments/hasTopicPractice";
import { SectionPractice } from "../assessments/SectionPractice";
import { Sources } from "../assessments/Sources";
import { BoxHeading } from "../code/BoxHeading";
import { CodePanel } from "../code/CodePanel";
import { anchorSelected } from "../curriculum/curriculumSlice";
import { DiscussWithClaude } from "../discuss/DiscussWithClaude";
import { buildExamplePrompt, buildExercisePrompt, buildSubsectionPrompt, SUBSECTION_MODES } from "../discuss/prompts";
import { usePromptContext } from "../discuss/usePromptContext";
import { canSpeak } from "../narration/speech";
import { followReference, goBack, readVisitData, writeVisitData } from "../navigation/history";
import { exampleAnchorId } from "../outline/deepLinks";
import { LevelLabel } from "../outline/LevelLabel";
import { levelLabel } from "../outline/levelLabels";
import { hasPractices } from "../practices/usePractices";
import { Quiz } from "../quiz/Quiz";
import { RefText } from "../refs/RefText";
import { TutorialVisuals } from "../visuals/TutorialVisuals";
import { BackToTop } from "./BackToTop";
import { toggleTitle } from "./oneRow";
import { richText } from "./RichText";
import { SkipButton } from "./SkipButton";
import { visitType } from "./topicTypes";
import { typeMentions } from "./typeMentions";
import { useHeaderHeight } from "./useHeaderHeight";
import { useStuckTitle } from "./useStuckTitle";
import { Fragment, lazy, type ReactNode, Suspense } from "react";

const SubsectionPractices = lazy(async () => ({
    default: (await import("../practices/SubsectionPractices")).SubsectionPractices,
}));

/** Loaded only for those who turn narration on. */
const ListenButton = lazy(() => import("../narration/ListenButton").then((m) => ({ default: m.ListenButton })));

interface Props {
    node: SubsectionNode;
    /** The topic's types, listed at the top of its page. */
    topicTypes: TypeDeclaration[];
    /** Called after a pick, as for a pick in the contents menu. */
    onPick: () => void;
}

export function SubsectionView({ node, topicTypes, onPick }: Props) {
    const text = node.explanation.trim();
    const hasContent = text.length > 0;
    const dispatch = useAppDispatch();
    const useExampleJumps = tutorial.id === "csharp-v2";
    const hasExampleLinks = useExampleJumps && node.codeExamples.length > 0;
    const blocks = hasExampleLinks ? text.split(/\n{2,}/) : [];

    const selectedExample = useAppSelector(({ curriculum }) => {
        const selected = curriculum.selectedNodeId;
        return hasExampleLinks && selected?.startsWith(`${node.id}-example-`) ? selected : null;
    });

    const visit = useAppSelector(({ curriculum }) => (selectedExample ? curriculum.navigationCount : undefined));

    const narration = useAppSelector((state) => state.fontSettings.current.narration);
    const listen = hasContent && canSpeak && narration;
    const practice = useHasTopicPractice(node.id);
    const promptContext = usePromptContext(node.id);
    const { ref, headerRef } = useHeaderHeight();
    const titleRef = useStuckTitle(headerRef);

    const types = node.declarations ?? [];

    /** A type's name as a link to its declaration at the top of the page. */
    function typeLink(declaration: TypeDeclaration, text: string, key: string | number, member?: string) {
        return (
            <Tag key={key} name="TypeLink">
                <button
                    type="button"
                    className="type-link"
                    onClick={(event) => visitType(declaration, node.id, event.currentTarget, member)}
                >
                    {breakable(text)}
                </button>
            </Tag>
        );
    }

    // Each type, and each member, is linked where this subsection first names it.
    const linked = new Set<TypeDeclaration>();
    const linkedMembers = new Set<string>();

    // What a method named without its type is resolved by.
    const context = {
        titles: [promptContext.crumbs.at(-2), node.title].join("\n"),
        code: [...node.codeExamples.map((example) => example.code), node.exercise.starterCode].join("\n"),
        prose: [node.explanation, ...node.pitfalls, node.exercise.prompt].join("\n"),
        declared: types.map((declaration) => declaration.type),
    };

    /** A run of prose with type names and cross-references as links. */
    function prose(text: string, bold = false, block = text): ReactNode {
        const pieces: ReactNode[] = [];
        let end = 0;

        for (const mention of typeMentions(text, topicTypes, linked, linkedMembers, { ...context, bold, block })) {
            // What is written straight after a name, such as a comma or ".Count", stays on its line.
            const tail = /^[^\s*]{0,12}(?=\s|$)/.exec(text.slice(mention.end))?.[0] ?? "";
            const name = text.slice(mention.start, mention.end);
            const link = typeLink(mention.declaration, name, mention.start, mention.member);
            pieces.push(<RefText key={end} text={text.slice(end, mention.start)} />);
            pieces.push(
                tail ? (
                    <span key={`${mention.start}-tail`} className="type-link-run">
                        {link}
                        {tail}
                    </span>
                ) : (
                    link
                ),
            );
            end = mention.end + tail.length;
        }

        pieces.push(<RefText key={end + 1} text={text.slice(end)} />);
        return pieces;
    }

    function jumpToExample(anchorId: string, button: HTMLButtonElement) {
        followReference(anchorId, null, button, () => dispatch(anchorSelected({ anchorId, nodeId: node.id })));
        writeVisitData("exampleBack", anchorId);
    }

    function backToLesson(anchorId: string) {
        if (readVisitData<string>("exampleBack") === anchorId) {
            goBack();
            return;
        }

        // The reader can also open an example straight from its header or a deep link.
        const button = document.getElementById(`${anchorId}-link`);
        button?.scrollIntoView({ block: "center" });
        button?.focus({ preventScroll: true });
    }

    function exampleButtons(afterBlock: number) {
        const buttons = node.codeExamples.flatMap(({ linkAfter }, i) => {
            const placement =
                linkAfter !== undefined && Number.isInteger(linkAfter) && linkAfter > 0 && linkAfter <= blocks.length
                    ? linkAfter
                    : blocks.length;

            if (placement !== afterBlock) {
                return [];
            }

            const anchorId = exampleAnchorId(node.id, i + 1);

            return (
                <button
                    id={`${anchorId}-link`}
                    key={anchorId}
                    type="button"
                    className="button example-jump"
                    aria-controls={anchorId}
                    onClick={(event) => jumpToExample(anchorId, event.currentTarget)}
                >
                    Example {i + 1} <span aria-hidden="true">↓</span>
                </button>
            );
        });

        return buttons.length > 0 && <div className="example-jumps">{buttons}</div>;
    }

    // Read in the order shown: the explanation, then the pitfalls, then the exercise.
    const explanation = hasExampleLinks
        ? blocks.map((block, index) => (
              <Fragment key={index}>
                  {richText(block, prose)}
                  {exampleButtons(index + 1)}
              </Fragment>
          ))
        : richText(node.explanation, prose);

    const pitfalls = node.pitfalls.map((pitfall) => <li key={pitfall}>{prose(pitfall)}</li>);
    const exercise = node.exercise.prompt ? prose(node.exercise.prompt) : null;

    return (
        <Tag name="SubsectionView">
            <article className="subsection" id={node.id} ref={ref}>
                <Tag name="Header">
                    <header ref={headerRef}>
                        <LevelLabel id={node.id} reveal counted />
                        <Tag name="Heading">
                            <h4>
                                <Tag name="TitleButton">
                                    <button
                                        type="button"
                                        className="subsection-title"
                                        title="Back to the top of this subsection"
                                        onClick={(event) => {
                                            if (!toggleTitle(event.currentTarget)) {
                                                ref.current?.scrollIntoView({ block: "start" });
                                            }
                                        }}
                                    >
                                        <span className="subsection-title-text one-row" ref={titleRef}>
                                            {breakable(node.title)}
                                        </span>
                                    </button>
                                </Tag>
                            </h4>
                        </Tag>
                        {hasContent && (
                            <Tag name="Controls">
                                <div className="subsection-actions">
                                    <DiscussWithClaude
                                        kind="subsection"
                                        subject={levelLabel(node.id)}
                                        modes={SUBSECTION_MODES}
                                        build={(mode) => buildSubsectionPrompt(mode, promptContext.crumbs)}
                                    />
                                    {listen && (
                                        <Suspense fallback={null}>
                                            <ListenButton node={node} />
                                        </Suspense>
                                    )}
                                </div>
                            </Tag>
                        )}
                    </header>
                </Tag>

                {!useExampleJumps && <SkipButton id={node.id} onPick={onPick} />}

                {hasContent ? (
                    <Tag name="Explanation">
                        <div className="explanation">{explanation}</div>
                    </Tag>
                ) : (
                    <>
                        <p className="muted">Content coming soon.</p>
                        {hasExampleLinks && exampleButtons(blocks.length)}
                    </>
                )}

                <TutorialVisuals visuals={node.visuals} />

                {types.length > 0 && (
                    <Tag name="TypeRefs">
                        <p className="type-refs">
                            <span>Types:</span>
                            {types.map((declaration) => typeLink(declaration, declaration.type, declaration.code))}
                        </p>
                    </Tag>
                )}

                {node.codeExamples.map((example, i) => {
                    const anchorId = exampleAnchorId(node.id, i + 1);

                    return (
                        <CodePanel
                            key={anchorId}
                            example={example}
                            label={`Example ${i + 1}`}
                            anchorId={anchorId}
                            showBox={{ id: anchorId, kind: "example" }}
                            lessonJump={
                                hasExampleLinks
                                    ? {
                                          visit: selectedExample === anchorId ? visit : undefined,
                                          back: () => backToLesson(anchorId),
                                      }
                                    : undefined
                            }
                            discuss={(mode) => buildExamplePrompt(mode, example)}
                        />
                    );
                })}

                {node.pitfalls.length > 0 && (
                    <Tag name="Pitfalls">
                        <section>
                            <BoxHeading title="Pitfalls" />
                            <ul>{pitfalls}</ul>
                        </section>
                    </Tag>
                )}

                {node.exercise.prompt && (
                    <CodePanel
                        label="Exercise"
                        example={{ title: "", language: tutorial.codeLanguage, code: node.exercise.starterCode }}
                        description={exercise}
                        showBox={{ id: node.id, kind: "exercise" }}
                        discuss={(mode) => buildExercisePrompt(mode, node.exercise)}
                    />
                )}

                {/* A module with a quiz for each topic has no quick ones under its subsections. */}
                {node.quiz.length > 0 && !practice && <Quiz questions={node.quiz} promptContext={promptContext} />}

                {hasPractices && (
                    <Suspense fallback={null}>
                        <SubsectionPractices id={node.id} />
                    </Suspense>
                )}

                <Sources sources={node.sources} />
                <Tag name="End">
                    <div className="subsection-end">
                        <SectionPractice id={node.id} />
                        <div className="back-row">
                            {/* The module, lesson, topic, section and subsection this is the end of. */}
                            {[1, 2, 3, 4, 5].map((level) => {
                                const id = node.id.split(".").slice(0, level).join(".");
                                return <BackToTop key={id} id={id} onPick={onPick} />;
                            })}
                        </div>
                    </div>
                </Tag>
            </article>
        </Tag>
    );
}
