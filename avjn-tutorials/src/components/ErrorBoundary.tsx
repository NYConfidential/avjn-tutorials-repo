import { Component, type ReactNode } from "react";

interface Props {
    children: ReactNode;
    /** What shows in place of a part that failed. Left out for an extra the page works without. */
    fallback?: ReactNode;
    /** A change tries the part again, as after a move to another page. */
    resetKey?: unknown;
}

/**
 * Keeps one part's failure, in drawing it or in loading its file, from blanking the whole app. React offers this to class
 * components alone.
 */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidUpdate(previous: Props) {
        if (this.state.failed && previous.resetKey !== this.props.resetKey) {
            this.setState({ failed: false });
        }
    }

    render() {
        return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
    }
}
