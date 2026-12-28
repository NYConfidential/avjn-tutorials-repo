import { breakable } from "../../components/breakable";
import { Tag } from "../../components/Tag";
import type { Practice } from "../../types/practice";
import { PracticeBody } from "./PracticeBody";

/** A subject's page: all of its practices, one under another. */
export function SubjectPractices({ practices }: { practices: Practice[] }) {
    return (
        <Tag name="SubjectPractices">
            <div>
                {practices.map((practice) => (
                    <article className="best-practice best-practice-listed" id={practice.id} key={practice.id}>
                        <h3>{breakable(practice.title)}</h3>
                        <div className="best-practice-body">
                            <PracticeBody practice={practice} />
                        </div>
                    </article>
                ))}
            </div>
        </Tag>
    );
}
