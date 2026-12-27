export const LANGS = ["en", "de", "ar"] as const;

export type Lang = (typeof LANGS)[number];

export const DEFAULT_LANG: Lang = "en";

export const isLang = (value: string): value is Lang => (LANGS as readonly string[]).includes(value);

export const dirOf = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");

/** Each language in its own words, as the switcher lists it. */
export const LANG_NAMES: Record<Lang, string> = { en: "English", de: "Deutsch", ar: "العربية" };
