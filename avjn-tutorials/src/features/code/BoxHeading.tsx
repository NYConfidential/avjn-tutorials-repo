import { Tag } from "../../components/Tag";
import { bringUp } from "./bringUp";

/** The header of a block with nothing to open, such as Pitfalls: a tap brings the block to the top. */
export function BoxHeading({ title }: { title: string }) {
    return (
        <Tag name="Heading">
            <h5 className="box-heading">
                <Tag name="TitleButton">
                    <button
                        type="button"
                        title={`Scroll ${title} to the top`}
                        onClick={(event) => bringUp(event.currentTarget.closest("section")!)}
                    >
                        {title}
                    </button>
                </Tag>
            </h5>
        </Tag>
    );
}
