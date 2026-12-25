import {
    useEffect,
    useMemo,
    useState,
    type PropsWithChildren,
} from "react";
import {
    ThemeProviderContext,
    type Theme,
    type ThemeProviderState,
} from "./theme-context";

function systemPrefersDark() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function ThemeProvider({
    children,
    storageKey = "theme",
    defaultTheme = "system",
}: PropsWithChildren<{ storageKey?: string; defaultTheme?: Theme }>) {
    const [theme, setThemeState] = useState<Theme>(() => {
        const stored = localStorage.getItem(storageKey);
        if (stored === "light" || stored === "dark" || stored === "system") {
            return stored;
        }
        return defaultTheme;
    });
    const [systemDark, setSystemDark] = useState(() =>
        typeof window === "undefined" ? false : systemPrefersDark()
    );

    const isDarkTheme = theme === "dark" || (theme === "system" && systemDark);

    useEffect(() => {
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = () => setSystemDark(media.matches);
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, []);

    useEffect(() => {
        const root = document.documentElement;
        root.classList.remove("light", "dark");
        root.classList.add(isDarkTheme ? "dark" : "light");
        root.style.colorScheme = isDarkTheme ? "dark" : "light";
    }, [isDarkTheme]);

    const value = useMemo<ThemeProviderState>(
        () => ({
            theme,
            isDarkTheme,
            setTheme: (next) => {
                localStorage.setItem(storageKey, next);
                setThemeState(next);
            },
        }),
        [theme, isDarkTheme, storageKey]
    );

    return (
        <ThemeProviderContext.Provider value={value}>
            {children}
        </ThemeProviderContext.Provider>
    );
}
