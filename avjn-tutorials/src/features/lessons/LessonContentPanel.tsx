import { breakable } from "../../components/breakable";
import { Tag } from "../../components/Tag";
import { LevelLabel } from "../outline/LevelLabel";
import { toggleTitle } from "./oneRow";
import { useHeaderHeight } from "./useHeaderHeight";
import { useStuckTitle } from "./useStuckTitle";
import { type ReactNode, useId } from "react";

interface Props {
    id: string;
    title: string;
    actions?: ReactNode;
    disclosure?: { expanded: boolean; onToggle: () => void };
    children: ReactNode;
}

/** The sticky heading and frame shared by prose sections and subsections. */
export function LessonContentPanel({ id, title, actions, disclosure, children }: Props) {
    const { ref, headerRef } = useHeaderHeight();
    const titleRef = useStuckTitle(headerRef);
    const contentId = useId();
    const Heading = disclosure ? "h3" : "h4";

    return (
        <Tag name={disclosure ? "SectionView" : "SubsectionView"}>
            <article className="subsection" id={id} ref={ref}>
                <Tag name="Header">
                    <header ref={headerRef}>
                        <LevelLabel id={id} reveal counted />
                        <Tag name="Heading">
                            <Heading className="subsection-heading">
                                <Tag name="TitleButton">
                                    <button
                                        type="button"
                                        className={disclosure ? "subsection-title disclosure" : "subsection-title"}
                                        title={disclosure ? undefined : "Back to the top of this subsection"}
                                        aria-expanded={disclosure?.expanded}
                                        aria-controls={disclosure ? contentId : undefined}
                                        onClick={(event) => {
                                            if (disclosure) {
                                                disclosure.onToggle();
                                            } else if (!toggleTitle(event.currentTarget)) {
                                                ref.current?.scrollIntoView({ block: "start" });
                                            }
                                        }}
                                    >
                                        <span className="subsection-title-text one-row" ref={titleRef}>
                                            {breakable(title)}
                                        </span>
                                    </button>
                                </Tag>
                            </Heading>
                        </Tag>
                        {actions}
                    </header>
                </Tag>
                {disclosure ? (
                    <div id={contentId} hidden={!disclosure.expanded}>
                        {children}
                    </div>
                ) : (
                    children
                )}
            </article>
        </Tag>
    );
}
