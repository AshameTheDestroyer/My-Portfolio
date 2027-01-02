import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { loader } from "./loader";
import { seo } from "./seo";

/** Day of the last content update (`YYYY-MM-DD`). Change it by hand when content changes. */
const lastUpdated = "2027-01-01";

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "VITE_");

    return {
        define: {
            __LAST_UPDATED__: JSON.stringify(lastUpdated),
        },
        plugins: [
            react({
                babel: {
                    plugins: [["babel-plugin-react-compiler"]],
                },
            }),
            tailwindcss(),
            seo(env.VITE_SITE_URL),
            loader(),
        ],
    };
});
