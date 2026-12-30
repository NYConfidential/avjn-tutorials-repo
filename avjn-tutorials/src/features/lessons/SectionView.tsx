import { useAppSelector } from "../../app/hooks";
import { RefText } from "../refs/RefText";
import { LessonContentPanel } from "./LessonContentPanel";
import { richText } from "./RichText";
import { useState } from "react";

interface Props {
    id: string;
    title: string;
    explanation: string;
}

/** A section with its own prose. Picking its heading from Contents or Search reopens it. */
export function SectionView({ id, title, explanation }: Props) {
    const selectedId = useAppSelector((state) => state.curriculum.selectedNodeId);
    const navigation = useAppSelector((state) => state.curriculum.navigationCount);
    const [collapsedAt, setCollapsedAt] = useState<number | null>(null);
    const expanded = collapsedAt === null || (selectedId === id && collapsedAt !== navigation);

    return (
        <LessonContentPanel
            id={id}
            title={title}
            disclosure={{ expanded, onToggle: () => setCollapsedAt(expanded ? navigation : null) }}
        >
            <div className="explanation">
                {richText(explanation, (text) => (
                    <RefText text={text} />
                ))}
            </div>
        </LessonContentPanel>
    );
}
