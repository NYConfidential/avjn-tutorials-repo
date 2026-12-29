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
    FONT_SCOPE_IDS,
    type FontScopeId,
} from "../settings/fontSettingsSlice";
import { ApplyConfirmDialog, SetDefaultConfirmDialog } from "./ApplyConfirmDialog";
import { FontSettingsPanel } from "./FontSettingsPanel";
import { FontDefaultsButtons } from "./FooterButtons";
import type { OptionsTab } from "./optionsTabs";
import { ViewerDialog } from "./ViewerDialog";
import type { Viewer } from "./viewers";
import { useEffect, useState } from "react";

interface OptionsDialogProps {
    open: boolean;
    onClose: () => void;
}

export function OptionsDialog({ open, onClose }: OptionsDialogProps) {
    const [active, setActive] = useState<OptionsTab>("app");
    const [confirming, setConfirming] = useState(false);
    const [defaulting, setDefaulting] = useState<FontScopeId | null>(null);
    const [viewer, setViewer] = useState<Viewer | null>(null);
    const [picking, setPicking] = useState(false);
    // The tabs stand above the scrolling settings, which they frame.
    const [tabsSlot, setTabsSlot] = useState<HTMLDivElement | null>(null);
    const colors = useAppSelector((state) => state.fontSettings.current);
    const dispatch = useAppDispatch();
    const applied = useAppSelector((state) => state.fontSettings.applied);
    const colorsPending = COLOR_KEYS.some((key) => colors[key] !== applied[key]);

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
                            onSetDefault={setDefaulting}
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
                <SetDefaultConfirmDialog tab={open ? defaulting : null} onClose={() => setDefaulting(null)} />
            </>
        </Tag>
    );
}
