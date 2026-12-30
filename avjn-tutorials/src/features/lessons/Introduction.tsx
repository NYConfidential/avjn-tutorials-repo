import { Tag } from "../../components/Tag";
import { RefText } from "../refs/RefText";
import { richText } from "./RichText";

/** A module's, lesson's or topic's introduction, read-only, under its header. Nothing without one. */
export function Introduction({ text }: { text: string | undefined }) {
    if (!text?.trim()) {
        return null;
    }

    return (
        <Tag name="Introduction">
            <div className="explanation introduction">
                {richText(text, (run) => (
                    <RefText text={run} />
                ))}
            </div>
        </Tag>
    );
}
