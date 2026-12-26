import { type FC } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./contexts/ThemeProvider";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";

import "@fontsource/figtree/latin-700.css";
import "@fontsource/figtree/latin-800.css";
import "@fontsource/red-hat-mono/latin-400.css";
import "@fontsource/red-hat-mono/latin-700.css";
import "./global.css";

const knownPath =
    import.meta.env.MODE === "preview" ||
    window.location.pathname === "/" || window.location.pathname === "/index.html";

export const Main: FC = () => {
    return (
        <ThemeProvider defaultTheme="dark" storageKey="theme-2">
            <a className="skip-link" href="#main">
                Skip to content
            </a>
            {knownPath ? <Home /> : <NotFound />}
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
