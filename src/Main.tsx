import { useEffect, useLayoutEffect, useState, type FC } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./contexts/ThemeProvider";
import { applyLanguage, LanguageContext, languageValue } from "./i18n/language";
import type { Lang } from "./i18n/languages";
import { languageHref, readLanguage, rememberLang } from "./i18n/route";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";

import "@fontsource/figtree/latin-700.css";
import "@fontsource/figtree/latin-800.css";
import "@fontsource/red-hat-mono/latin-400.css";
import "@fontsource/red-hat-mono/latin-700.css";
/* Only downloaded once Arabic text asks for them */
import "@fontsource/el-messiri/arabic-400.css";
import "@fontsource/el-messiri/arabic-600.css";
import "@fontsource/el-messiri/arabic-700.css";
import "@fontsource/el-messiri/latin-400.css";
import "@fontsource/el-messiri/latin-600.css";
import "@fontsource/el-messiri/latin-700.css";
import "@fontsource/lalezar/arabic-400.css";
import "./global.css";

const knownPath =
    import.meta.env.MODE === "preview" ||
    window.location.pathname === "/" || window.location.pathname === "/index.html";

const initialLang = readLanguage();
applyLanguage(initialLang);

export const Main: FC = () => {
    const [lang, setLangState] = useState<Lang>(initialLang);

    useLayoutEffect(() => applyLanguage(lang), [lang]);

    useEffect(() => {
        const onPop = () => setLangState(readLanguage());
        window.addEventListener("popstate", onPop);
        return () => window.removeEventListener("popstate", onPop);
    }, []);

    const setLang = (next: Lang) => {
        rememberLang(next);
        if (next === lang) return;
        window.history.pushState(window.history.state, "", languageHref(next));
        setLangState(next);
    };

    const value = languageValue(lang, setLang);

    return (
        <ThemeProvider defaultTheme="dark" storageKey="theme-2">
            <LanguageContext value={value}>
                <a className="skip-link" href="#main">
                    {value.t.skipToContent}
                </a>
                {knownPath ? <Home /> : <NotFound />}
            </LanguageContext>
        </ThemeProvider>
    );
};

const w = window as unknown as {
    __reactRoot?: ReturnType<typeof createRoot>;
};

if (w.__reactRoot == null) {
    w.__reactRoot = createRoot(document.getElementById("root")!);
}

w.__reactRoot.render(<Main />);
