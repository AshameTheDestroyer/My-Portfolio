import type { Lang } from "./i18n/languages";

/** Set by the script loader.ts writes into index.html, before the app starts. */
type LoaderHandle = {
    reduced: boolean;
    /** How much of what the page waits for has arrived, from 0 to 1. */
    track: (fraction: number) => void;
    whenFull: (callback: () => void) => void;
};

declare global {
    interface Window {
        pageLoader?: LoaderHandle;
    }
}

/**
 * A picture that fails counts as arrived at once, so this only frees the page when something hangs: nothing at all
 * has arrived for this long. A slow connection that keeps delivering is always waited for.
 */
const STALL_MS = 30000;
const FLIGHT_MS = 800;

const LATIN_FONTS = ["700 1em Figtree", "800 1em Figtree", "400 1em 'Red Hat Mono'", "700 1em 'Red Hat Mono'"];
/* A sample of Arabic text, so the Arabic subset of each font is the one that loads */
const ARABIC_FONTS = ["400 1em 'El Messiri'", "600 1em 'El Messiri'", "700 1em 'El Messiri'", "400 1em Lalezar"];
const ARABIC_SAMPLE = "هاشم ونّوس";

let markReady = () => {};
let lifted = false;
/** Settles once the loader starts to lift, or at once when there is no loader. */
export const pageReady = new Promise<void>((resolve) => {
    markReady = () => {
        lifted = true;
        resolve();
    };
});

/** Work the page needs done before it is shown, from components that mount with it. */
const held: Promise<unknown>[] = [];
let onHeld: ((task: Promise<unknown>) => void) | null = null;

/** Keeps the loader up until `task` settles. Called from an effect, so it is in place before revealPage runs. */
export function holdPage(task: Promise<unknown>) {
    if (lifted) return;
    held.push(task);
    onHeld?.(task);
}

/** Fetches and decodes a picture that is not on the page yet, such as the skill icons of a group not shown. */
export function preloadImage(src: string) {
    const image = new Image();
    image.src = src;
    holdPage(image.decode());
    return image;
}

const windowLoaded = () =>
    new Promise<void>((resolve) => {
        if (document.readyState === "complete") resolve();
        else window.addEventListener("load", () => resolve(), { once: true });
    });

/** A lazy picture far down the page would only start to load once someone scrolls to it, so it loads now instead. */
const imageReady = (image: HTMLImageElement) => {
    if (image.loading === "lazy") image.loading = "eager";
    return image.decode();
};

const unlock = () => {
    document.documentElement.classList.remove("is-page-loading");
    const root = document.getElementById("root");
    if (root == null) return;
    root.inert = false;
    root.removeAttribute("aria-busy");
};

const lift = (loader: HTMLElement, reduced: boolean) => {
    unlock();
    markReady();
    loader.style.pointerEvents = "none";

    const mark = loader.querySelector<HTMLElement>(".page-loader-mark");
    const target = document.querySelector<HTMLImageElement>(".site-header .brand img");
    const to = target?.getBoundingClientRect();
    const remove = () => {
        loader.remove();
        document.documentElement.classList.remove("page-loader-flying");
    };

    if (reduced || mark == null || to == null || to.width === 0) {
        loader.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: "ease-out", fill: "forwards" }).finished.then(remove, remove);
        return;
    }

    /* The logo flies into its place in the header, settling with a little squash like soft clay */
    const from = mark.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const scale = to.width / from.width;
    document.documentElement.classList.add("page-loader-flying");
    const flight = mark.animate(
        [
            { transform: "none" },
            { transform: "translate(0, -6%) scale(1.06)", offset: 0.18 },
            { transform: `translate(${dx}px, ${dy}px) scale(${scale * 1.12}, ${scale * 0.9})`, offset: 0.86 },
            { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
        ],
        { duration: FLIGHT_MS, easing: "cubic-bezier(0.55, 0, 0.25, 1)", fill: "forwards" },
    );
    const fades = [".page-loader-ground", ".page-loader-label"].map((selector, index) =>
        loader.querySelector(selector)?.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: index === 0 ? FLIGHT_MS * 0.7 : 200,
            delay: index === 0 ? FLIGHT_MS * 0.2 : 0,
            easing: "ease-out",
            fill: "forwards",
        }).finished,
    );
    Promise.all([flight.finished, ...fades]).then(remove, remove);
};

/**
 * Called once the app has mounted. Waits for everything the page shows: every picture on it, lazy ones included,
 * the fonts in use, the work components hold the page for (the skill icons, the footer's line art), and the window's
 * load event. The logo fills as each arrives, and the loader lifts only once all of it has.
 */
export function revealPage(lang: Lang) {
    const loader = document.getElementById("page-loader");
    const handle = window.pageLoader;
    if (loader == null || handle == null) {
        unlock();
        markReady();
        return;
    }

    let total = 0;
    let arrived = 0;
    let done = false;
    let stall = 0;

    const finish = () => {
        if (done) return;
        done = true;
        window.clearTimeout(stall);
        onHeld = null;
        handle.track(1);
        handle.whenFull(() => lift(loader, handle.reduced));
    };
    const watch = () => {
        window.clearTimeout(stall);
        stall = window.setTimeout(finish, STALL_MS);
    };
    const settle = () => {
        if (done) return;
        arrived++;
        handle.track(arrived / total);
        watch();
        if (arrived === total) finish();
    };
    const wait = (task: Promise<unknown>) => {
        total++;
        task.then(settle, settle);
    };

    for (const image of document.images) wait(imageReady(image));
    for (const font of LATIN_FONTS) wait(document.fonts.load(font));
    if (lang === "ar") for (const font of ARABIC_FONTS) wait(document.fonts.load(font, ARABIC_SAMPLE));
    wait(document.fonts.ready);
    wait(windowLoaded());
    held.forEach(wait);
    onHeld = wait;

    handle.track(0);
    watch();
}
