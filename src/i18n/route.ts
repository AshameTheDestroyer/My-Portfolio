import { DEFAULT_LANG, isLang, type Lang } from "./languages";

const PARAM = "language";
const STORAGE_KEY = "language";

const rememberedLang = (): Lang | undefined => {
    try {
        const value = localStorage.getItem(STORAGE_KEY);
        return value && isLang(value) ? value : undefined;
    } catch {
        return undefined;
    }
};

export const rememberLang = (lang: Lang) => {
    try {
        localStorage.setItem(STORAGE_KEY, lang);
    } catch {
        /* private mode: the choice lasts for this visit only */
    }
};

/** The current address with `?language=` set for `lang`, or left out for English. Other params and the hash stay. */
export const languageHref = (lang: Lang, from: string = window.location.href) => {
    const url = new URL(from);
    if (lang === DEFAULT_LANG) url.searchParams.delete(PARAM);
    else url.searchParams.set(PARAM, lang);
    return `${url.pathname}${url.search}${url.hash}`;
};

/**
 * Reads `?language=` from the address. Without it, the remembered choice or English; an unknown value becomes English.
 * The address is then tidied in place, so English never shows in it.
 */
export function readLanguage(): Lang {
    const value = new URL(window.location.href).searchParams.get(PARAM);
    let lang: Lang;
    if (value == null) {
        lang = rememberedLang() ?? DEFAULT_LANG;
    } else {
        lang = isLang(value) ? value : DEFAULT_LANG;
        if (isLang(value)) rememberLang(lang);
    }
    const tidy = languageHref(lang);
    if (tidy !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
        window.history.replaceState(window.history.state, "", tidy);
    }
    return lang;
}
