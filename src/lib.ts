import type { Lang } from "./i18n/languages";

/** Resolves a file in /public, also when the site is served from a sub-folder. */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;

const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : undefined;

/** The letters a reader sees, so an Arabic letter keeps its vowel mark when text is typed out letter by letter. */
export const graphemes = (text: string) => (segmenter ? [...segmenter.segment(text)].map((part) => part.segment) : [...text]);

/** Marks Latin-only text on the Arabic page as English, so it keeps the letter-spacing it has on the English page */
export const latinLang = (text: string, lang: Lang) => (lang === "ar" && !/\p{Script=Arabic}/u.test(text) ? "en" : undefined);

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/** Holds each step of a pinned scene still for a moment before moving on to the next. */
export const settle = (position: number) => {
    const index = Math.floor(position);
    const t = clamp((position - index - 0.18) / 0.64);
    return index + t * t * (3 - 2 * t);
};
