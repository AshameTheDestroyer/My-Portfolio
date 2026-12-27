import type { FC } from "react";
import { useLanguage } from "../i18n/language";
import { languageHref } from "../i18n/route";

export const NotFound: FC = () => {
    const { lang, t } = useLanguage();
    return (
        <main id="main" className="not-found" tabIndex={-1}>
            {/* Hosts answer unknown paths with the portfolio page, so this keeps them out of search results */}
            <meta name="robots" content="noindex" />
            <h1>{t.notFound}</h1>
            <p>{t.notFoundText}</p>
            <p>
                <a href={languageHref(lang, new URL(import.meta.env.BASE_URL, window.location.origin).href)}>{t.notFoundHome}</a>
            </p>
        </main>
    );
};
