import { useEffect, useMemo, useState, type PropsWithChildren } from "react";
import { ThemeProviderContext, type Theme, type ThemeProviderState } from "./theme-context";

function systemPrefersDark() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyTheme(theme: Theme) {
    const root = document.documentElement;
    const dark = theme === "dark" || (theme === "system" && systemPrefersDark());
    root.classList.toggle("dark", dark);
    root.classList.toggle("light", !dark);
}

export function ThemeProvider({
    children,
    storageKey = "theme",
    defaultTheme = "light",
}: PropsWithChildren<{ storageKey?: string; defaultTheme?: Theme }>) {
    const [theme, setThemeState] = useState<Theme>(() => {
        const stored = localStorage.getItem(storageKey) as Theme | null;
        return stored ?? defaultTheme;
    });
    const [systemDark, setSystemDark] = useState(() =>
        typeof window === "undefined" ? false : systemPrefersDark(),
    );

    useEffect(() => {
        applyTheme(theme);
    }, [theme, systemDark]);

    useEffect(() => {
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = () => setSystemDark(media.matches);
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, []);

    const value = useMemo<ThemeProviderState>(
        () => ({
            theme,
            isDarkTheme: theme === "dark" || (theme === "system" && systemDark),
            setTheme: (next) => {
                localStorage.setItem(storageKey, next);
                setThemeState(next);
                applyTheme(next);
            },
        }),
        [theme, systemDark, storageKey],
    );

    return <ThemeProviderContext.Provider value={value}>{children}</ThemeProviderContext.Provider>;
}
