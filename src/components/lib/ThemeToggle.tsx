import { type FC } from "react";
import { useTheme } from "../../contexts/theme-context";

export const ThemeToggle: FC = () => {
    const { isDarkTheme, setTheme } = useTheme();
    return (
        <button
            type="button"
            className="theme-btn"
            onClick={() => setTheme(isDarkTheme ? "light" : "dark")}
        >
            {isDarkTheme ? "Switch to light theme" : "Switch to dark theme"}
        </button>
    );
};
