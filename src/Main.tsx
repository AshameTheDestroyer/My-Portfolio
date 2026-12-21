import { type FC } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./contexts/ThemeProvider";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";

import "./global.css";

export const Main: FC = () => {
    const path = window.location.pathname;
    const known = path === "/" || path === "/index.html";

    return <ThemeProvider>{known ? <Home /> : <NotFound />}</ThemeProvider>;
};

const w = window as unknown as {
    __reactRoot?: ReturnType<typeof createRoot>;
};

if (w.__reactRoot == null) {
    w.__reactRoot = createRoot(document.getElementById("root")!);
}

w.__reactRoot.render(<Main />);
