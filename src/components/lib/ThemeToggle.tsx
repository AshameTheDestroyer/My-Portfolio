import type { FC } from "react";
import { useTheme } from "../../hooks/useTheme";

export const ThemeToggle: FC = () => {
    const { isDarkTheme, setTheme } = useTheme();
    const next = isDarkTheme ? "light" : "dark";

    return (
        <button
            type="button"
            className="theme-toggle"
            aria-label={isDarkTheme ? "Switch to light theme" : "Switch to dark theme"}
            onClick={() => setTheme(next)}
        >
            {isDarkTheme ? "Light" : "Dark"}
        </button>
    );
};
