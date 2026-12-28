import { Tag } from "../../components/Tag";
import { FONT_GROUP_IDS } from "../settings/fontSettingsSlice";
import { useShowUsage } from "../usage/owner";
import { UsagePanel } from "../usage/UsagePanel";
import { AppFields, type AppFieldsProps } from "./AppFields";
import { GroupFields } from "./GroupFields";
import { OPTIONS_TABS, type OptionsTab, tabLabel } from "./optionsTabs";
import { ScopeNote } from "./ScopeNote";
import { type Viewer } from "./viewers";
import { type KeyboardEvent, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

export interface FontSettingsPanelProps {
    active: OptionsTab;
    onActiveChange: (tab: OptionsTab) => void;
    onOpenViewer: (viewer: Viewer) => void;
    onPickColor: () => void;
    /** Where the tabs go when they stand outside the settings; without it they sit above them. */
    tabsSlot?: HTMLElement | null;
}

export function FontSettingsPanel({ active, onActiveChange, onOpenViewer, onPickColor, tabsSlot }: FontSettingsPanelProps) {
    const tabRefs = useRef<Partial<Record<OptionsTab, HTMLButtonElement | null>>>({});
    const id = useId();
    const showUsage = useShowUsage();
    const tabs: readonly OptionsTab[] = showUsage ? [...OPTIONS_TABS, "usage"] : OPTIONS_TABS;

    // The tabs stay in view while the settings scroll, so a tab picked from further down starts at its top.
    const section = useRef<HTMLElement>(null);
    useEffect(() => {
        section.current?.closest(".dialog-body")?.scrollTo?.({ top: 0 });
    }, [active]);

    // Arrow keys, Home and End move between the tabs, as in the ARIA tabs pattern.
    function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        const index = tabs.indexOf(active);
        const last = tabs.length - 1;
        const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: last }[event.key];
        if (next === undefined) {
            return;
        }
        event.preventDefault();
        const tab = tabs[(next + tabs.length) % tabs.length];
        onActiveChange(tab);
        tabRefs.current[tab]?.focus();
    }

    const tabList = (
        <Tag name="Tabs">
            <div className="font-tabs" role="tablist" aria-label="Options">
                {tabs.map((tab) => (
                    <Tag key={tab} name="Tab">
                        <button
                            ref={(el) => {
                                tabRefs.current[tab] = el;
                            }}
                            type="button"
                            role="tab"
                            id={`${id}-tab-${tab}`}
                            aria-controls={`${id}-panel-${tab}`}
                            aria-selected={active === tab}
                            tabIndex={active === tab ? 0 : -1}
                            data-label={tabLabel(tab)}
                            onClick={() => onActiveChange(tab)}
                            onKeyDown={onTabKeyDown}
                        >
                            {tabLabel(tab)}
                        </button>
                    </Tag>
                ))}
            </div>
        </Tag>
    );

    return (
        <Tag name="FontSettingsPanel">
            <section ref={section} className="font-settings">
                {tabsSlot ? createPortal(tabList, tabsSlot) : tabList}

                {tabs.map((tab) => (
                    <Tag key={tab} name="TabPanel">
                        <div
                            role="tabpanel"
                            id={`${id}-panel-${tab}`}
                            aria-labelledby={`${id}-tab-${tab}`}
                            hidden={active !== tab}
                            className="font-group"
                        >
                            {active === tab && <TabContent tab={tab} onOpenViewer={onOpenViewer} onPickColor={onPickColor} />}
                        </div>
                    </Tag>
                ))}

                {FONT_GROUP_IDS.map((group) => group === active && <ScopeNote key={group} />)}
            </section>
        </Tag>
    );
}

function TabContent({ tab, ...appProps }: AppFieldsProps & { tab: OptionsTab }) {
    switch (tab) {
        case "app":
            return <AppFields {...appProps} />;
        case "usage":
            return <UsagePanel />;
        default:
            return <GroupFields group={tab} />;
    }
}
