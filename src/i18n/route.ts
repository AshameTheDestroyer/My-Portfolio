import { DEFAULT_LANG, isLang, LANGS, type Lang } from "./languages";

const PARAM = "language";
const STORAGE_KEY = "language";
const BASE = import.meta.env.BASE_URL;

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

/** The page's own path for `lang`: the bare address for English, and `/de` or `/ar` for the others. */
export const langPath = (lang: Lang) => (lang === DEFAULT_LANG ? BASE : `${BASE}${lang}`);

/**
 * Reads a path: which language it names, and whether it is one of the portfolio's own pages. `/de`, `/de/`,
 * `/de.html` and `/de/index.html` are all the German page; `/de/anything-else` is German but not a page.
 */
export const parsePath = (pathname: string): { lang?: Lang; page: boolean } => {
    if (!pathname.startsWith(BASE)) return { page: false };
    const [first = "", ...rest] = pathname.slice(BASE.length).split("/");
    const lang = first.replace(/\.html$/, "");
    if (LANGS.includes(lang as Lang) && lang !== DEFAULT_LANG) {
        const page = rest.length === 0 || (rest.length === 1 && (rest[0] === "" || rest[0] === "index.html"));
        return { lang: lang as Lang, page: page && (first === lang || rest.length === 0) };
    }
    return { page: rest.length === 0 && (first === "" || first === "index.html") };
};

/** The address of `lang`'s page, keeping the other params and the hash of `from`. */
export const languageHref = (lang: Lang, from: string = window.location.href) => {
    const url = new URL(from);
    url.searchParams.delete(PARAM);
    return `${langPath(lang)}${url.search}${url.hash}`;
};

/**
 * The language of the current address and whether it is a portfolio page. The path decides; the bare address
 * falls back to an old `?language=` link, then to the remembered choice, then to English. A portfolio page's
 * address is then tidied in place to its language's own path, so `?language=` and English never show in it.
 */
export function readLanguage(): { lang: Lang; page: boolean } {
    const url = new URL(window.location.href);
    const { lang: fromPath, page } = parsePath(url.pathname);
    const param = url.searchParams.get(PARAM);
    let lang: Lang;
    if (fromPath) {
        lang = fromPath;
        rememberLang(lang);
    } else if (page && param != null && isLang(param)) {
        lang = param;
        rememberLang(lang);
    } else {
        lang = rememberedLang() ?? DEFAULT_LANG;
    }
    if (page) {
        const tidy = languageHref(lang);
        if (tidy !== `${url.pathname}${url.search}${url.hash}`) {
            window.history.replaceState(window.history.state, "", tidy);
        }
    }
    return { lang, page };
}
