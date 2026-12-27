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

/** No visitor waits longer than this from the moment they opened the page, however slow a picture is. */
const MAX_WAIT_MS = 8000;
const FLIGHT_MS = 800;

const LATIN_FONTS = ["700 1em Figtree", "800 1em Figtree", "400 1em 'Red Hat Mono'", "700 1em 'Red Hat Mono'"];
/* A sample of Arabic text, so the Arabic subset of each font is the one that loads */
const ARABIC_FONTS = ["400 1em 'El Messiri'", "600 1em 'El Messiri'", "700 1em 'El Messiri'", "400 1em Lalezar"];
const ARABIC_SAMPLE = "هاشم ونّوس";

let markReady = () => {};
/** Settles once the loader starts to lift, or at once when there is no loader. */
export const pageReady = new Promise<void>((resolve) => {
    markReady = resolve;
});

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
 * Called once the app has mounted. Waits for the fonts in use and every picture the page loads straight away
 * (the hero, the header logo and the project scene), drawing the logo as each arrives, then lifts the loader.
 */
export function revealPage(lang: Lang) {
    const loader = document.getElementById("page-loader");
    const handle = window.pageLoader;
    if (loader == null || handle == null) {
        unlock();
        markReady();
        return;
    }

    const images = [...document.images].filter((image) => image.loading !== "lazy");
    const fonts = [
        ...LATIN_FONTS.map((font) => document.fonts.load(font)),
        ...(lang === "ar" ? ARABIC_FONTS.map((font) => document.fonts.load(font, ARABIC_SAMPLE)) : []),
    ];
    const tasks = [...images.map((image) => image.decode()), ...fonts].map((task) => task.catch(() => undefined));

    let arrived = 0;
    handle.track(0);
    for (const task of tasks) void task.then(() => handle.track(++arrived / tasks.length));

    const limit = new Promise((resolve) => window.setTimeout(resolve, Math.max(0, MAX_WAIT_MS - performance.now())));
    void Promise.race([Promise.all(tasks), limit]).then(() => {
        handle.track(1);
        handle.whenFull(() => lift(loader, handle.reduced));
    });
}
