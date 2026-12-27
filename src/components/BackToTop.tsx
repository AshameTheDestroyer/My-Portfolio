import { ArrowUp } from "lucide-react";
import { useEffect, useState, type FC } from "react";
import { useLanguage } from "../i18n/language";
import { Tooltip } from "./Tooltip";

/** Floats in the corner from the Projects section onwards. */
export const BackToTop: FC = () => {
    const [shown, setShown] = useState(false);
    const { t } = useLanguage();

    useEffect(() => {
        const update = () => {
            const projects = document.getElementById("projects");
            if (projects == null) return;
            setShown(projects.getBoundingClientRect().top <= window.innerHeight * 0.35);
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, []);

    const toTop = () => {
        document.getElementById("main")?.focus({ preventScroll: true });
        window.scrollTo({ top: 0 });
    };

    return (
        <Tooltip content={t.backToTop}>
            <button type="button" className={`to-top${shown ? " is-shown" : ""}`} aria-label={t.backToTop} onClick={toTop}>
                <ArrowUp aria-hidden="true" />
            </button>
        </Tooltip>
    );
};
