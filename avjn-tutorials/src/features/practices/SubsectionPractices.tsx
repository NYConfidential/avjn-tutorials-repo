import { breakable } from "../../components/breakable";
import { Tag } from "../../components/Tag";
import { PracticeBody } from "./PracticeBody";
import { usePractices } from "./usePractices";

/** The practices left open, so that Back from one of their links finds them as they were. */
const opened = new Set<string>();

/** The practices a subsection names, each closed to start with. */
export function SubsectionPractices({ id }: { id: string }) {
    const found = usePractices().flatMap(({ page, practices }) =>
        practices.filter((practice) => practice.refs.includes(id)).map((practice) => ({ page, practice })),
    );

    return found.map(({ page, practice }) => {
        const key = `${id} ${practice.id}`;

        return (
            <Tag key={practice.id} name="Practice">
                <details
                    className="best-practice"
                    open={opened.has(key)}
                    onToggle={(event) => {
                        if (event.currentTarget.open) {
                            opened.add(key);
                        } else {
                            opened.delete(key);
                        }
                    }}
                >
                    <summary>Best practice: {breakable(practice.title)}</summary>
                    <div className="best-practice-body">
                        <PracticeBody practice={practice} from={id} page={page} />
                    </div>
                </details>
            </Tag>
        );
    });
}
