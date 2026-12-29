import "../../components/dialog.css";
import "./options.css";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Dialog } from "../../components/Dialog";
import { HeaderColorPicker } from "../../components/headerColor/HeaderColorPicker";
import { Tag } from "../../components/Tag";
import { SAMPLE_ID, stopIfSpeaking } from "../narration/speech";
import {
    COLOR_KEYS,
    colorChanged,
    colorsApplied,
    colorsDiscarded,
    FONT_GROUP_IDS,
    FONT_SCOPE_IDS,
    type FontGroupId,
    sameLayers,
    tabBaseRestored,
} from "../settings/fontSettingsSlice";
import { ApplyConfirmDialog, ResetConfirmDialog } from "./ApplyConfirmDialog";
import { keepDraft, type OptionsDraft } from "./draft";
import { FontSettingsPanel } from "./FontSettingsPanel";
import { FontDefaultsButtons } from "./FooterButtons";
import type { OptionsTab } from "./optionsTabs";
import { useValueColumn } from "./useValueColumn";
import { ViewerDialog } from "./ViewerDialog";
import type { Viewer } from "./viewers";
import { useEffect, useState } from "react";

interface OptionsDialogProps {
    open: boolean;
    onClose: () => void;
    /** Where the window was before Refresh. */
    start?: OptionsDraft;
}

/** The part of the window that scrolls, found from the tabs above it. */
const bodyOf = (tabs: HTMLElement | null) => tabs?.closest(".dialog")?.querySelector(".dialog-body");

export function OptionsDialog({ open, onClose, start }: OptionsDialogProps) {
    const [active, setActive] = useState<OptionsTab>(start?.tab ?? "app");
    const [confirming, setConfirming] = useState(false);
    const [resetting, setResetting] = useState<FontGroupId | null>(null);
    const [viewer, setViewer] = useState<Viewer | null>(null);
    const [picking, setPicking] = useState(false);
    // The tabs stand above the scrolling settings, which they frame.
    const [tabsSlot, setTabsSlot] = useState<HTMLDivElement | null>(null);
    const colors = useAppSelector((state) => state.fontSettings.current);
    const applied = useAppSelector((state) => state.fontSettings.applied);
    const dispatch = useAppDispatch();
    const colorsPending = COLOR_KEYS.some((key) => colors[key] !== applied[key]);
    useValueColumn(bodyOf(tabsSlot));

    // Changes not applied yet outlive a Refresh.
    useEffect(() => {
        const keep = () => {
            if (!sameLayers(colors, applied)) {
                keepDraft({ current: colors, tab: active, top: bodyOf(tabsSlot)?.scrollTop ?? 0, open });
            }
        };

        window.addEventListener("pagehide", keep);
        return () => window.removeEventListener("pagehide", keep);
    });

    // After the tab has gone to its top, as it does when picked.
    useEffect(() => {
        if (tabsSlot && start) {
            const timer = setTimeout(() => bodyOf(tabsSlot)?.scrollTo({ top: start.top }), 100);
            return () => clearTimeout(timer);
        }
    }, [tabsSlot, start]);

    // A voice sample doesn't outlast the window.
    useEffect(() => {
        if (!open) {
            stopIfSpeaking(SAMPLE_ID);
        }
    }, [open]);

    return (
        <Tag name="OptionsDialog">
            <>
                <Dialog
                    open={open}
                    title="Options"
                    onClose={onClose}
                    floating
                    className="options tabbed"
                    bar={<div ref={setTabsSlot} />}
                    footer={
                        <FontDefaultsButtons
                            tab={active}
                            onReset={() => setResetting(FONT_GROUP_IDS.find((id) => id === active) ?? null)}
                            onApply={() => setConfirming(true)}
                            onClose={onClose}
                        />
                    }
                >
                    <FontSettingsPanel
                        tabsSlot={tabsSlot}
                        active={active}
                        onActiveChange={setActive}
                        onOpenViewer={setViewer}
                        onPickColor={() => setPicking(true)}
                    />
                </Dialog>
                {/* Beside the Options window, not inside it, so that closing this one leaves Options open. */}
                <ViewerDialog viewer={open ? viewer : null} onClose={() => setViewer(null)} />
                <HeaderColorPicker
                    open={open && picking}
                    colors={colors}
                    onChange={(key, value) => dispatch(colorChanged([key, value]))}
                    pending={colorsPending}
                    onApply={() => dispatch(colorsApplied())}
                    onCancel={() => dispatch(colorsDiscarded())}
                    onClose={() => setPicking(false)}
                />
                <ApplyConfirmDialog
                    open={open && confirming}
                    tab={FONT_SCOPE_IDS.find((id) => id === active) ?? "app"}
                    onClose={() => setConfirming(false)}
                />
                <ResetConfirmDialog
                    open={open && resetting !== null}
                    title="Reset to Default?"
                    text="Everything on this tab goes back to the same as Application."
                    onReset={() => resetting && dispatch(tabBaseRestored(resetting))}
                    onClose={() => setResetting(null)}
                />
            </>
        </Tag>
    );
}
