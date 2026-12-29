import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { StepSlider } from "../../components/StepSlider";
import { Tag } from "../../components/Tag";
import {
    getVoiceList,
    refreshVoices,
    SAMPLE_ID,
    speak,
    statusOf,
    stopIfSpeaking,
    stopSpeaking,
    subscribe,
    subscribeVoices,
} from "../narration/speech";
import {
    ALL_LANGUAGES,
    languageOf,
    loadVoiceLanguage,
    saveVoiceLanguage,
    shownLanguage,
    voiceLanguages,
} from "../narration/voiceLanguages";
import {
    FACTORY_SPEECH_RATE,
    SPEECH_RATE_MAX,
    SPEECH_RATE_MIN,
    SPEECH_RATE_STEP,
    speechRateChanged,
    speechVoiceChanged,
} from "../settings/fontSettingsSlice";
import { CustomMark } from "./CustomMark";
import { type ReactNode, useEffect, useId, useState, useSyncExternalStore } from "react";

/** How fast the Listen button reads. Only the Application tab has it: it is about the lessons, like the Show boxes. */
export function SpeechRateField() {
    const dispatch = useAppDispatch();
    const rate = useAppSelector((state) => state.fontSettings.current.speechRate);
    const id = useId();
    const set = (value: number) => dispatch(speechRateChanged(value));
    const shown = `${Math.round(rate * 100)}%`;

    return (
        <Tag name="SpeechRateField">
            <div className="field speech-rate-field">
                <div className="field-label-row">
                    <label htmlFor={`${id}-rate`}>Narration speed</label>
                    {rate !== FACTORY_SPEECH_RATE && <CustomMark />}
                </div>
                <StepSlider
                    id={`${id}-rate`}
                    min={SPEECH_RATE_MIN}
                    max={SPEECH_RATE_MAX}
                    step={SPEECH_RATE_STEP}
                    value={rate}
                    onChange={set}
                    usual={FACTORY_SPEECH_RATE}
                    lessLabel="Slower narration"
                    moreLabel="Faster narration"
                    shown={shown}
                />
            </div>
        </Tag>
    );
}

const SAMPLE_TEXT = "This is how the tutorial will sound when it is read aloud.";

/**
 * Which of the device's voices reads, on the Application tab: the voice with its sample button first, then what's passed
 * in (the speed), and last the language that narrows the list.
 */
export function SpeechVoiceField({ children }: { children?: ReactNode }) {
    const dispatch = useAppDispatch();
    const chosen = useAppSelector((state) => state.fontSettings.current.speechVoice);
    const usual = useAppSelector((state) => state.fontSettings.current.base.speechVoice);
    const voices = useSyncExternalStore(subscribeVoices, getVoiceList);
    const id = useId();
    const playing = useSyncExternalStore(subscribe, () => statusOf(SAMPLE_ID)) !== "idle";

    // The sample stops when the voice changes, by a pick, Cancel or Reset, and when the tab is left.
    useEffect(() => () => stopIfSpeaking(SAMPLE_ID), [chosen]);

    const [picked, setPicked] = useState(loadVoiceLanguage);
    const [found, setFound] = useState<number | null>(null);
    const language = shownLanguage(picked, voices);

    // The chosen voice stays listed in another language too, since it is still the one that reads.
    const listed = voices.filter(
        (voice) => language === ALL_LANGUAGES || languageOf(voice) === language || voice.voiceURI === chosen,
    );

    // A voice this device doesn't have shows as Default, which is what speaks in its place.
    const shown = voices.some((voice) => voice.voiceURI === chosen) ? chosen : "";

    const sample = playing ? "Stop sample" : "Play sample";

    return (
        <Tag name="SpeechVoiceField">
            <>
                <div className="field speech-voice-field">
                    <div className="field-label-row">
                        <label htmlFor={`${id}-voice`}>Voice</label>
                        {chosen !== usual && <CustomMark />}
                    </div>
                    <div className="voice-control">
                        <select id={`${id}-voice`} value={shown} onChange={(e) => dispatch(speechVoiceChanged(e.target.value))}>
                            <option value="">Default</option>
                            {listed.map((voice) => (
                                <option key={voice.voiceURI} value={voice.voiceURI}>
                                    {voice.name} ({voice.lang})
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            className="reset-button voice-play"
                            aria-label={sample}
                            title={sample}
                            onClick={() =>
                                playing ? stopSpeaking() : speak({ id: SAMPLE_ID, chunks: [SAMPLE_TEXT] }, () => null)
                            }
                        >
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                                <path d={playing ? "M6 6h12v12H6z" : "M7 5l12 7-12 7z"} />
                            </svg>
                        </button>
                    </div>
                </div>
                {children}
                <div className="field voice-language-field">
                    <div className="field-label-row">
                        <label htmlFor={`${id}-language`}>Voice language</label>
                    </div>
                    <div className="voice-control">
                        <select
                            id={`${id}-language`}
                            value={language}
                            onChange={(e) => {
                                setPicked(e.target.value);
                                saveVoiceLanguage(e.target.value);
                            }}
                        >
                            <option value={ALL_LANGUAGES}>All voices</option>
                            {voiceLanguages(voices).map(({ code, name }) => (
                                <option key={code} value={code}>
                                    {name}
                                </option>
                            ))}
                        </select>
                        <button type="button" className="reset-button voice-refresh" onClick={() => setFound(refreshVoices())}>
                            Refresh voices
                        </button>
                    </div>
                    <div className="voice-note">
                        <p className="field-note" role="status">
                            {found !== null &&
                                `The browser reports ${found} ${found === 1 ? "voice" : "voices"}. If a new one is missing, close the browser completely and open it again.`}
                        </p>
                        {found !== null && (
                            <button
                                type="button"
                                className="dialog-close"
                                aria-label="Hide message"
                                onClick={() => setFound(null)}
                            >
                                ×
                            </button>
                        )}
                    </div>
                </div>
            </>
        </Tag>
    );
}
