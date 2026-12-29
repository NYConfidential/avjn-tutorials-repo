import "./narration.css";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Tag } from "../../components/Tag";
import type { SubsectionNode } from "../../types/lesson";
import { findNode, selectModuleEntry } from "../content/lessonsSlice";
import { nodeInView } from "../curriculum/curriculumSlice";
import { levelLabel } from "../outline/levelLabels";
import { pageIdOf } from "../outline/pages";
import { pauseSpeaking, type Reading, resumeSpeaking, speak, statusOf, stopIfSpeaking, stopSpeaking, subscribe } from "./speech";
import { readableSubsections, subsectionSpeech } from "./speechText";
import { useEffect, useSyncExternalStore } from "react";

const reading = (node: SubsectionNode): Reading => ({ id: node.id, chunks: subsectionSpeech(node) });

const ICONS = {
    play: <path d="M6 3l15 9-15 9z" />,
    pause: <path d="M5 4h5v16H5zM14 4h5v16h-5z" />,
    stop: <path d="M5 5h14v14H5z" />,
};

interface ControlProps {
    icon: keyof typeof ICONS;
    name: string;
    label: string;
    onClick: () => void;
}

function Control({ icon, name, label, onClick }: ControlProps) {
    return (
        <Tag name={`${name}Button`}>
            <button type="button" className="part-button listen-button" aria-label={label} title={name} onClick={onClick}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                    {ICONS[icon]}
                </svg>
            </button>
        </Tag>
    );
}

/**
 * Reads this subsection aloud, then goes on down the topic's page, one subsection after another. Play turns into Stop
 * while reading, with Pause beside it; Play in Pause's place goes on from where it paused.
 */
export function ListenButton({ node }: { node: SubsectionNode }) {
    const dispatch = useAppDispatch();
    const status = useSyncExternalStore(subscribe, () => statusOf(node.id));
    const navigationCount = useAppSelector((state) => state.curriculum.navigationCount);
    const content = useAppSelector((state) => selectModuleEntry(state, node.id.split(".")[0])?.content);

    // Stop when the reader picks another place or the subsection leaves the page.
    useEffect(() => () => stopIfSpeaking(node.id), [node.id, navigationCount]);

    /** The topic's next subsection, brought into view and marked in the contents menu; null after its last one. */
    function goOn(afterId: string): Reading | null {
        const topic = content && findNode(content, pageIdOf(afterId));
        const list = topic ? readableSubsections(topic) : [];
        const at = list.findIndex((s) => s.id === afterId);
        const next = at < 0 ? undefined : list[at + 1];

        if (!next) {
            return null;
        }

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.getElementById(next.id)?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
        dispatch(nodeInView(next.id));

        return reading(next);
    }

    const place = levelLabel(node.id);
    const idle = status === "idle";

    // The first button stays the same element from Play to Stop, so it keeps the keyboard's focus.
    return (
        <Tag name="ListenButton">
            <>
                <Control
                    icon={idle ? "play" : "stop"}
                    name={idle ? "Play" : "Stop"}
                    label={idle ? `Listen to ${place}` : `Stop listening to ${place}`}
                    onClick={() => (idle ? speak(reading(node), goOn) : stopSpeaking())}
                />
                {!idle && (
                    <Control
                        icon={status === "paused" ? "play" : "pause"}
                        name={status === "paused" ? "Play" : "Pause"}
                        label={`${status === "paused" ? "Resume" : "Pause"} listening to ${place}`}
                        onClick={status === "paused" ? resumeSpeaking : pauseSpeaking}
                    />
                )}
            </>
        </Tag>
    );
}
