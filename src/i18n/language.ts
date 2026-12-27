import { createContext, useContext } from "react";
import { contentFor, type Content } from "./content";
import { DEFAULT_LANG, dirOf, type Lang } from "./languages";
import { META } from "./meta";
import { STRINGS, type Strings } from "./strings";

export type LanguageValue = {
    lang: Lang;
    dir: "ltr" | "rtl";
    t: Strings;
    content: Content;
    setLang: (lang: Lang) => void;
};

export const languageValue = (lang: Lang, setLang: (lang: Lang) => void): LanguageValue => ({
    lang,
    dir: dirOf(lang),
    t: STRINGS[lang],
    content: contentFor(lang),
    setLang,
});

export const LanguageContext = createContext<LanguageValue>(languageValue(DEFAULT_LANG, () => undefined));

export const useLanguage = () => useContext(LanguageContext);

/** Puts the language on the page itself: `lang`, `dir`, the tab title, the description and the canonical link. */
export const applyLanguage = (lang: Lang) => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = dirOf(lang);
    document.title = META[lang].title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", META[lang].description);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
        const url = new URL(canonical.href);
        url.search = lang === DEFAULT_LANG ? "" : `?language=${lang}`;
        canonical.href = url.href;
    }
};
