import { useEffect } from "react";

/**
 * Stops the page from scrolling while `locked` is true, and puts it back where it was afterwards.
 * The root keeps its scrollbar gutter (see html in global.css), so hiding the scrollbar moves nothing.
 */
export function useScrollLock(locked: boolean) {
    useEffect(() => {
        if (!locked) return;
        const root = document.documentElement;
        const top = window.scrollY;
        root.classList.add("is-scroll-locked");
        return () => {
            root.classList.remove("is-scroll-locked");
            if (window.scrollY !== top) window.scrollTo({ top, behavior: "instant" });
        };
    }, [locked]);
}
