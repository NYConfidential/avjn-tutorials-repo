import "./practices.css";
import type { Practice } from "../../types/practice";
import { Sources } from "../assessments/Sources";
import { BoxHeading } from "../code/BoxHeading";
import { CodePanel } from "../code/CodePanel";
import { richText } from "../lessons/RichText";
import { levelPath } from "../outline/levelLabels";
import { RefText } from "../refs/RefText";
import { Fragment } from "react";

const prose = (text: string) => <RefText text={text} />;

/** A link to each place, by its badge path. */
function Places({ label, ids }: { label: string; ids: string[] }) {
    return (
        ids.length > 0 && (
            <p className="best-practice-places">
                {label}
                {ids.map((id) => (
                    <Fragment key={id}>
                        {" "}
                        <RefText text={levelPath(id)} />
                    </Fragment>
                ))}
            </p>
        )
    );
}

interface Props {
    practice: Practice;
    /** The subsection it is read in, which needs no link to itself. */
    from?: string;
    /** The subject's page, when it is read elsewhere. */
    page?: string;
}

export function PracticeBody({ practice, from, page }: Props) {
    return (
        <>
            <Places label={from ? "Also applies to:" : "Applies to:"} ids={practice.refs.filter((id) => id !== from)} />
            <div className="explanation">{richText(practice.explanation, prose)}</div>
            {practice.codeExamples.map((example, i) => (
                <CodePanel key={example.title} example={example} label={`Example ${i + 1}`} />
            ))}
            {practice.pitfalls.length > 0 && (
                <section>
                    <BoxHeading title="Pitfalls" />
                    <ul>
                        {practice.pitfalls.map((pitfall) => (
                            <li key={pitfall}>{prose(pitfall)}</li>
                        ))}
                    </ul>
                </section>
            )}
            <Sources sources={practice.sources} />
            {page && <Places label="All on this subject:" ids={[page]} />}
        </>
    );
}
