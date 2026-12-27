import { Tag } from "./Tag";

/** Says that a part couldn't be shown, with the way to try again. Floating, for a part that has no place on the page. */
export function LoadFailed({ floating = false }: { floating?: boolean }) {
    return (
        <Tag name="LoadFailed">
            <div className={floating ? "load-failed floating" : "load-failed"} role="alert">
                <p>This part couldn&rsquo;t be shown.</p>
                <button type="button" className="button" onClick={() => window.location.reload()}>
                    Reload
                </button>
            </div>
        </Tag>
    );
}
