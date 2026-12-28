import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const status = { noteTestRun: vi.fn(), checkTestRuns: vi.fn() };
vi.mock("../features/testStatus/testStatus", () => status);

/** Stands for the deploy's WebSocket. */
class Socket {
    static opened: Socket[] = [];
    listeners: Record<string, (event?: unknown) => void> = {};
    close = vi.fn(() => this.listeners.close?.());
    url: string;
    constructor(url: string) {
        this.url = url;
        Socket.opened.push(this);
    }
    addEventListener(name: string, listener: (event?: unknown) => void) {
        this.listeners[name] = listener;
    }
}

let update: typeof import("./updateCheck");
let deployed = "test 2026-01-01T00:00:00Z";
let hidden = false;
/** What the module under test listens to, taken away after each test so that it can't answer the next one's events. */
let listened: [EventTarget, string, EventListener][] = [];

beforeEach(async () => {
    for (const target of [window, document]) {
        const add = target.addEventListener.bind(target);
        vi.spyOn(target, "addEventListener").mockImplementation((name: string, listener: unknown) => {
            listened.push([target, name, listener as EventListener]);
            add(name, listener as EventListener);
        });
    }
    vi.resetModules();
    Socket.opened = [];
    deployed = "test 2026-01-01T00:00:00Z";
    hidden = false;
    status.noteTestRun.mockClear();
    vi.stubGlobal("WebSocket", Socket);
    vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
    vi.spyOn(window, "fetch").mockImplementation(async (input) =>
        String(input).includes("negotiate")
            ? new Response('{"url":"wss://updates"}')
            : new Response(JSON.stringify({ build: deployed })),
    );
    update = await import("./updateCheck");
});

afterEach(() => {
    listened.forEach(([target, name, listener]) => target.removeEventListener(name, listener));
    listened = [];
    vi.unstubAllGlobals();
});

describe("newerVersionDeployed", () => {
    it("compares version.json with this build", async () => {
        await expect(update.newerVersionDeployed()).resolves.toBe(false);
        deployed = "test 2026-02-02T00:00:00Z";
        await expect(update.newerVersionDeployed()).resolves.toBe(true);
    });

    it("is false when that can't be told", async () => {
        vi.spyOn(window, "fetch").mockResolvedValue(new Response("", { status: 404 }));
        await expect(update.newerVersionDeployed()).resolves.toBe(false);
        vi.spyOn(window, "fetch").mockRejectedValue(new Error("offline"));
        await expect(update.newerVersionDeployed()).resolves.toBe(false);
    });
});

describe("watching for a deploy", () => {
    async function watch() {
        const listener = vi.fn();
        update.subscribeToUpdate(listener);
        update.watchForUpdate();
        await vi.waitFor(() => expect(Socket.opened).toHaveLength(1));
        return { listener, socket: Socket.opened[0] };
    }

    const message = (socket: Socket, data: string) => socket.listeners.message({ data });

    it("tells once when a deploy's message finds a new version", async () => {
        const { listener, socket } = await watch();

        deployed = "new";
        message(socket, "{}");
        await vi.waitFor(() => expect(update.updatePending()).toBe(true));
        message(socket, "not json");

        expect(listener).toHaveBeenCalledOnce();
    });

    it("passes on a test run's result", async () => {
        const { socket } = await watch();

        message(socket, '{"type":"tests","run":7,"passed":false}');

        await vi.waitFor(() => expect(status.noteTestRun).toHaveBeenCalledWith(7, true));
    });

    it("holds a connection only while the page is visible", async () => {
        const { socket } = await watch();

        hidden = true;
        document.dispatchEvent(new Event("visibilitychange"));
        expect(socket.close).toHaveBeenCalledOnce();

        hidden = false;
        document.dispatchEvent(new Event("visibilitychange"));
        await vi.waitFor(() => expect(Socket.opened).toHaveLength(2));
    });

    it("reconnects only after a connection that had lasted", async () => {
        const { socket } = await watch();
        const now = vi.spyOn(Date, "now").mockReturnValue(1_000);
        socket.listeners.open();
        now.mockReturnValue(100_000);

        socket.listeners.close();

        await vi.waitFor(() => expect(Socket.opened).toHaveLength(2));
        Socket.opened[1].listeners.open();
        Socket.opened[1].listeners.close();
        await new Promise((done) => setTimeout(done, 20));
        expect(Socket.opened).toHaveLength(2);
    });
});

describe("the update bar", () => {
    it("takes a further row", () => {
        const listener = vi.fn();
        const stop = update.subscribeToUpdate(listener);

        update.showNotice("row");
        stop();
        update.showNotice("other");

        expect(listener).toHaveBeenCalledOnce();
        expect(update.shownNotice()).toBe("other");
    });

    it("marks the load that follows its Refresh, and that one only", async () => {
        const reload = vi.fn();
        vi.stubGlobal("location", { reload });
        update.refreshForUpdate();
        vi.unstubAllGlobals();
        expect(reload).toHaveBeenCalledOnce();

        vi.resetModules();
        expect((await import("./updateCheck")).openedByRefresh).toBe(true);
        vi.resetModules();
        expect((await import("./updateCheck")).openedByRefresh).toBe(false);
    });
});
