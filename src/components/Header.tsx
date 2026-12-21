import { useEffect, useId, useRef, useState, type FC } from "react";
import { NAV, LINKS } from "../data/content";
import { useTheme } from "../contexts/theme-context";

export const Header: FC = () => {
    const { isDarkTheme, setTheme } = useTheme();
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [active, setActive] = useState("home");
    const menuId = useId();
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        const ids = NAV.map((item) => item.id);
        const syncActive = () => {
            let current = ids[0];
            for (const id of ids) {
                const node = document.getElementById(id);
                if (node && node.getBoundingClientRect().top <= 140) current = id;
            }
            setActive(current);
        };
        syncActive();
        window.addEventListener("scroll", syncActive, { passive: true });
        return () => window.removeEventListener("scroll", syncActive);
    }, []);

    useEffect(() => {
        if (!open) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false);
                menuButtonRef.current?.focus();
            }
            if (event.key === "Tab" && panelRef.current) {
                const focusable = panelRef.current.querySelectorAll<HTMLElement>("a, button");
                if (!focusable.length) return;
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        };
        document.addEventListener("keydown", onKey);
        panelRef.current?.querySelector<HTMLElement>("a")?.focus();
        return () => {
            document.body.style.overflow = previous;
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const closeAndGo = () => setOpen(false);

    return (
        <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
            <div className="header-inner">
                <a className="mark" href="#home" aria-label="Hashem Wannous, home">
                    HW
                </a>
                <nav className="nav-desktop" aria-label="Section">
                    {NAV.map((item) => (
                        <a
                            key={item.id}
                            href={`#${item.id}`}
                            aria-current={active === item.id ? "true" : undefined}
                        >
                            {item.label}
                        </a>
                    ))}
                </nav>
                <div className="header-actions">
                    <a className="resume-link resume-desktop" href={LINKS.resume} download>
                        Resume PDF
                    </a>
                    <button
                        type="button"
                        className="theme-btn"
                        onClick={() => setTheme(isDarkTheme ? "light" : "dark")}
                    >
                        {isDarkTheme ? "Switch to light theme" : "Switch to dark theme"}
                    </button>
                    <button
                        ref={menuButtonRef}
                        type="button"
                        className="menu-btn"
                        aria-expanded={open}
                        aria-controls={menuId}
                        onClick={() => setOpen((value) => !value)}
                    >
                        {open ? "Close menu" : "Menu"}
                    </button>
                </div>
            </div>
            <div
                ref={panelRef}
                id={menuId}
                className={`menu-panel${open ? " is-open" : ""}`}
                hidden={!open}
            >
                <nav aria-label="Section">
                    <ul>
                        {NAV.map((item) => (
                            <li key={item.id}>
                                <a href={`#${item.id}`} onClick={closeAndGo}>
                                    {item.label}
                                </a>
                            </li>
                        ))}
                        <li>
                            <a href={LINKS.resume} download onClick={closeAndGo}>
                                Resume PDF
                            </a>
                        </li>
                    </ul>
                </nav>
            </div>
        </header>
    );
};
