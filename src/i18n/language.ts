import { createContext, useContext } from "react";
import { contentFor, type Content } from "./content";
import { DEFAULT_LANG, dirOf, LANGS, type Lang } from "./languages";
import { META } from "./meta";
import { langPath } from "./route";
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

const setMeta = (selector: string, content: string) => document.querySelector(selector)?.setAttribute("content", content);

/**
 * Puts the language on the page itself: `lang`, `dir`, the tab title, the description, the canonical link and the
 * share tags, matching what seo.ts writes into that language's own page.
 */
export const applyLanguage = (lang: Lang) => {
    const root = document.documentElement;
    const meta = META[lang];
    root.lang = lang;
    root.dir = dirOf(lang);
    document.title = meta.title;
    setMeta('meta[name="description"]', meta.description);
    for (const key of ["og:title", "twitter:title"]) setMeta(`meta[property="${key}"], meta[name="${key}"]`, meta.title);
    for (const key of ["og:description", "twitter:description"]) {
        setMeta(`meta[property="${key}"], meta[name="${key}"]`, meta.description);
    }
    for (const key of ["og:image:alt", "twitter:image:alt"]) setMeta(`meta[property="${key}"], meta[name="${key}"]`, meta.imageAlt);
    setMeta('meta[property="og:locale"]', meta.locale);
    const others = LANGS.filter((other) => other !== lang);
    document.querySelectorAll('meta[property="og:locale:alternate"]').forEach((tag, index) => {
        tag.setAttribute("content", META[others[index]].locale);
    });
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
        const page = new URL(langPath(lang), canonical.href).href;
        canonical.href = page;
        setMeta('meta[property="og:url"]', page);
        const image = new URL(`${import.meta.env.BASE_URL}${meta.image}`, page).href;
        for (const key of ["og:image", "twitter:image"]) setMeta(`meta[property="${key}"], meta[name="${key}"]`, image);
    }
};
