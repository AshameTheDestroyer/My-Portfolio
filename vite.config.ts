import { execFileSync } from "node:child_process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { loader } from "./loader";
import { seo } from "./seo";

/** Calendar day of HEAD, from the repo. Empty only when git cannot answer. */
const lastUpdated = () => {
    try {
        return execFileSync("git", ["log", "-1", "--format=%cs"], { encoding: "utf8" }).trim();
    } catch {
        return "";
    }
};

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "VITE_");

    return {
        define: {
            __LAST_UPDATED__: JSON.stringify(lastUpdated()),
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
