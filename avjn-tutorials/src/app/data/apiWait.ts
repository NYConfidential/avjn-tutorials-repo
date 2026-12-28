/**
 * The wait for the API. A call that has had no answer for as long as Options says is late, and the app then asks, once
 * for all of them, whether to keep waiting or to use the static files. The calls stay on their way meanwhile.
 */
import { store } from "../store";

interface Call {
    timer?: ReturnType<typeof setTimeout>;
    late: boolean;
    giveUp: () => void;
}

const calls = new Set<Call>();
const listeners = new Set<() => void>();
let filesOnly = false;
let asking = false;
let promptAdded = false;

/** Whether the reader chose "Use static", which lasts until the page is loaded again. */
export const usingStatic = () => filesOnly;

/** Picking the API on the front page's switch asks it again. */
export function askApiAgain() {
    filesOnly = false;
}

export const askingToWait = () => asking;

export function subscribeToWait(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

/** Shows or takes away the question, by whether any call is late. */
function update() {
    const late = [...calls].some((call) => call.late);

    if (late === asking) {
        return;
    }

    asking = late;

    // Loaded the first time it is needed, apart from everything else on screen.
    if (asking && !promptAdded) {
        promptAdded = true;
        void import("../../components/addApiWaitPrompt").then(({ addApiWaitPrompt }) => addApiWaitPrompt());
    }

    listeners.forEach((listener) => listener());
}

function startTimer(call: Call) {
    clearTimeout(call.timer);
    call.late = false;
    call.timer = setTimeout(() => {
        call.late = true;
        update();
    }, store.getState().fontSettings.current.apiWait * 1000);
}

/** Every call on its way gets the whole wait again. */
export function keepWaiting() {
    calls.forEach(startTimer);
    update();
}

export function useStaticFiles() {
    filesOnly = true;
    calls.forEach((call) => call.giveUp());
}

/** Times one call, as it is sent. The function it returns is called when the call ends. */
export function startWaiting(giveUp: () => void): (answered: boolean) => void {
    const call: Call = { late: false, giveUp };
    calls.add(call);
    startTimer(call);

    return (answered) => {
        clearTimeout(call.timer);
        calls.delete(call);

        // An answer shows that the API is awake, so the others get the whole wait again.
        if (answered && asking) {
            keepWaiting();
        } else {
            update();
        }
    };
}
