import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type History = typeof import("./history");
type Slice = typeof import("../curriculum/curriculumSlice");

let history: History;
let slice: Slice;
let stop: () => void;
/** The screen's width, which the phone and stacked layouts are asked from. */
let width = 1200;

function newStore() {
    return configureStore({
        reducer: { curriculum: slice.default },
        middleware: (all) => all().concat(history.historyMiddleware),
    });
}
let configureStore: typeof import("@reduxjs/toolkit").configureStore;
let store: ReturnType<typeof newStore>;

/** Back and Forward are answered later, as in a browser. */
async function travel(go: () => void) {
    const arrived = new Promise((done) => window.addEventListener("popstate", done, { once: true }));
    go();
    await arrived;
}

const back = () => travel(() => window.history.back());
const place = () => store.getState().curriculum;

async function start(hash = "") {
    window.history.replaceState(null, "", `/${hash}`);
    store = newStore();
    stop = history.startHistory(store);
}

beforeEach(async () => {
    vi.resetModules();
    width = 1200;
    vi.spyOn(window, "matchMedia").mockImplementation(
        (query) => ({ matches: width <= Number(/max-width: (\d+)px/.exec(query)?.[1] ?? 0) }) as MediaQueryList,
    );
    ({ configureStore } = await import("@reduxjs/toolkit"));
    slice = await import("../curriculum/curriculumSlice");
    history = await import("./history");
});

afterEach(() => stop?.());

describe("the Back list", () => {
    it("makes a step for each pick, and Back and Forward go through them", async () => {
        await start();
        store.dispatch(slice.nodeSelected("1.1.1"));
        store.dispatch(slice.nodeSelected("1.1.2"));
        expect(window.location.hash).toBe("#/1.1.2");

        await back();
        expect(place().selectedNodeId).toBe("1.1.1");
        expect(window.location.hash).toBe("#/1.1.1");

        await travel(() => window.history.forward());
        expect(place().selectedNodeId).toBe("1.1.2");
    });

    it("makes no second step for picking the place already showing", async () => {
        await start();
        store.dispatch(slice.nodeSelected("1.1.1"));
        store.dispatch(slice.nodeSelected("1.1.2"));
        store.dispatch(slice.nodeSelected("1.1.2"));

        await back();
        expect(place().selectedNodeId).toBe("1.1.1");
    });

    it("opens the place of a deep link the app is started with", async () => {
        await start("#/13.quizzes/13-quiz-2");

        expect(place().selectedAssessment).toEqual({ moduleId: "13", kind: "quizzes" });
        expect(place().selectedNodeId).toBe("13-quiz-2");
    });

    it("shows nothing picked for a hash that isn't a place", async () => {
        await start("#/nonsense");

        expect(place().selectedPageId).toBeNull();
    });

    it("keeps what a page saves with a visit, and brings it back with Back", async () => {
        await start();
        store.dispatch(slice.nodeSelected("1.1.1"));
        history.writeVisitData("answers", [2]);
        store.dispatch(slice.nodeSelected("1.1.2"));
        expect(history.readVisitData("answers")).toBeUndefined();

        await back();
        expect(history.readVisitData("answers")).toEqual([2]);
    });

    it("stops following Back once stopped", async () => {
        await start();
        store.dispatch(slice.nodeSelected("1.1.1"));
        store.dispatch(slice.nodeSelected("1.1.2"));
        stop();

        await back();
        expect(place().selectedNodeId).toBe("1.1.2");
    });
});

describe("a topic's panel", () => {
    it("is closed by going Back when the page without it is the step before", async () => {
        await start();
        store.dispatch(slice.nodeSelected("2.1.1"));
        store.dispatch(slice.nodeSelected("2.1.1.quizzes"));

        await travel(() => history.closePanel("2.1.1", store.dispatch));
        expect(place().selectedNodeId).toBe("2.1.1");
    });

    it("turns the step into its page when it was opened some other way", async () => {
        await start("#/2.1.1.quizzes");

        history.closePanel("2.1.1", store.dispatch);

        expect(place().selectedNodeId).toBe("2.1.1");
        expect(window.location.hash).toBe("#/2.1.1");
    });
});

describe("a view over the page", () => {
    it("closes on Back and leaves the reader where they were", async () => {
        await start();
        store.dispatch(slice.nodeSelected("1.1.1"));
        store.dispatch(slice.nodeSelected("1.1.2"));
        const close = vi.fn();
        history.openOverlay(close);

        await back();

        expect(close).toHaveBeenCalledOnce();
        expect(place().selectedNodeId).toBe("1.1.2");
    });

    it("hands Back to the view under it once the upper one is closed", async () => {
        await start();
        store.dispatch(slice.nodeSelected("1.1.1"));
        const closeUnder = vi.fn();
        const closeOver = vi.fn();
        history.openOverlay(closeUnder);
        const over = history.openOverlay(closeOver);

        await travel(() => over.dismiss());
        expect(closeOver).toHaveBeenCalledOnce();
        expect(closeUnder).not.toHaveBeenCalled();

        await back();
        expect(closeUnder).toHaveBeenCalledOnce();
    });

    it("is not closed again after it went away by itself", async () => {
        await start();
        store.dispatch(slice.nodeSelected("1.1.1"));
        const close = vi.fn();
        const view = history.openOverlay(close);

        view.release();
        view.dismiss();

        expect(close).not.toHaveBeenCalled();
    });
});

describe("a followed reference", () => {
    it("gives the new place its way back, even to the place already showing", async () => {
        await start();
        store.dispatch(slice.nodeSelected("1.1.1"));
        const link = document.body.appendChild(document.createElement("a"));
        link.className = "ref-link";

        history.followReference("1.1.1", "Back to the question", link, () => store.dispatch(slice.nodeSelected("1.1.1")));
        expect(history.readVisitData("refBack")).toBe("Back to the question");

        await back();
        expect(history.readVisitData("refSpot")).toMatchObject({ index: 0 });
        link.remove();
    });
});

describe("on a phone", () => {
    beforeEach(() => {
        width = 360;
    });

    it("leaves a step for the contents menu, and Back opens it over the same lesson", async () => {
        await start();
        store.dispatch(slice.nodeSelected("1.1.1"));
        history.leaveMenuStep("1.1.2");
        store.dispatch(slice.nodeSelected("1.1.2"));
        const reveals = place().revealCount;

        await back();

        expect(place().revealCount).toBe(reveals + 1);
        // The lesson under the menu is the one the reader was in, not the one before.
        expect(place().selectedNodeId).toBe("1.1.2");
    });

    it("returns to the lesson when the reader closes that menu", async () => {
        await start();
        store.dispatch(slice.nodeSelected("1.1.1"));
        history.leaveMenuStep("1.1.2");
        store.dispatch(slice.nodeSelected("1.1.2"));
        await back();
        const picks = place().navigationCount;

        history.menuClosed();

        expect(place().navigationCount).toBe(picks + 1);
        expect(place().selectedNodeId).toBe("1.1.2");
    });
});

describe("beside the lesson", () => {
    it("leaves no menu step", async () => {
        await start();
        store.dispatch(slice.nodeSelected("1.1.1"));
        history.leaveMenuStep("1.1.2");
        store.dispatch(slice.nodeSelected("1.1.2"));
        const reveals = place().revealCount;

        await back();

        expect(place().selectedNodeId).toBe("1.1.1");
        expect(place().revealCount).toBe(reveals);
    });
});
