import { type ReactNode, useEffect, useRef, useState } from "react";

export function VisualScroll({ label, children }: { label: string; children: ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    const [overflow, setOverflow] = useState({ horizontal: false, vertical: false });

    useEffect(() => {
        const viewport = ref.current;
        if (!viewport) return;

        const observer = new ResizeObserver(() => {
            setOverflow({
                horizontal: viewport.scrollWidth > viewport.clientWidth,
                vertical: viewport.scrollHeight > viewport.clientHeight,
            });
        });

        observer.observe(viewport);
        if (viewport.firstElementChild) observer.observe(viewport.firstElementChild);

        return () => observer.disconnect();
    }, []);

    const scrollable = overflow.horizontal || overflow.vertical;

    return (
        <>
            {overflow.horizontal && <p className="tutorial-visual-scroll-hint">Scroll sideways to see the full visual.</p>}
            <div
                ref={ref}
                className="tutorial-visual-scroll"
                role={scrollable ? "region" : undefined}
                aria-label={scrollable ? label : undefined}
                tabIndex={scrollable ? 0 : undefined}
            >
                {children}
            </div>
        </>
    );
}
