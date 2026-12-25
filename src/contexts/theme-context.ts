import { createContext, useContext } from "react";

export type Theme = "dark" | "light" | "system";

export type ThemeProviderState = {
    theme: Theme;
    isDarkTheme: boolean;
    setTheme: (theme: Theme) => void;
};

export const ThemeProviderContext = createContext<
    ThemeProviderState | undefined
>(undefined);

export function useTheme() {
    const context = useContext(ThemeProviderContext);
    if (context == null) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }
    return context;
}
