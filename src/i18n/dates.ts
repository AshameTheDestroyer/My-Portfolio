import type { Lang } from "./languages";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* Arabic keeps Latin digits, as the rest of the site's numbers do. */
const LOCALES: Record<Exclude<Lang, "en">, string> = { de: "de-DE", ar: "ar-u-nu-latn" };

const parts = (value: string) => value.split("-").map(Number);

/** "2026-06" as "Jun 2026", "Juni 2026" or "يونيو 2026". */
export const formatMonth = (value: string, lang: Lang) => {
    const [year, month] = parts(value);
    if (lang === "en") return `${MONTHS[month - 1]} ${year}`;
    return new Intl.DateTimeFormat(LOCALES[lang], { month: "short", year: "numeric", timeZone: "UTC" }).format(Date.UTC(year, month - 1, 1));
};

/** "2026-08-13" as "13 Aug 2026", "13. Aug. 2026" or "13 أغسطس 2026". */
export const formatDay = (value: string, lang: Lang) => {
    const [year, month, day] = parts(value);
    if (lang === "en") return `${day} ${MONTHS[month - 1]} ${year}`;
    return new Intl.DateTimeFormat(LOCALES[lang], { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
        Date.UTC(year, month - 1, day),
    );
};

export const formatRange = (from: string, to: string | undefined, lang: Lang, present: string) =>
    `${formatMonth(from, lang)} – ${to ? formatMonth(to, lang) : present}`;
