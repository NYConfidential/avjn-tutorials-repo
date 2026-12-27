import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Description } from "../../components/Description";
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
import { useEffect, useId, useState, useSyncExternalStore } from "react";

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
                <Description name="About narration speed">
                    <p className="field-note">The speed of the voice behind the Play button, from the next sentence it reads.</p>
                </Description>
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
                    lessLabel="Slower narration"
                    moreLabel="Faster narration"
                    shown={shown}
                />
            </div>
        </Tag>
    );
}

const SAMPLE_TEXT = "This is how the tutorial will sound when it is read aloud.";

/** Which of the device's voices reads. Beside the speed, on the Application tab. */
export function SpeechVoiceField() {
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

    return (
        <Tag name="SpeechVoiceField">
            <div className="field speech-voice-field">
                <Description name="About voices">
                    <p className="field-note">
                        A voice on this device, used from the next sentence read. The tutorials are in English, so a voice for
                        another language may sound odd.
                    </p>
                </Description>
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
                <p className="field-note" role="status">
                    {found !== null &&
                        `The browser reports ${found} ${found === 1 ? "voice" : "voices"}. If a new one is missing, close the browser completely and open it again.`}
                </p>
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
                        className="reset-button"
                        onClick={() => (playing ? stopSpeaking() : speak({ id: SAMPLE_ID, chunks: [SAMPLE_TEXT] }, () => null))}
                    >
                        {playing ? "Stop sample" : "Play sample"}
                    </button>
                </div>
            </div>
        </Tag>
    );
}
