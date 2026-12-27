import { Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type CSSProperties, type FC } from "react";
import { navItems } from "../data/resume";
import { useLanguage } from "../i18n/language";
import { LanguageMenu } from "./LanguageMenu";

export const Header: FC = () => {
    const { lang, t } = useLanguage();
    const [menuOpen, setMenuOpen] = useState(false);
    const [compact, setCompact] = useState(
        () => typeof window !== "undefined" && window.innerWidth < 1100
    );
    const [current, setCurrent] = useState("home");
    const headerRef = useRef<HTMLElement>(null);
    const brandRef = useRef<HTMLAnchorElement>(null);
    const measureRef = useRef<HTMLUListElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const languageRef = useRef<HTMLDivElement>(null);
    const menuId = useId();

    useEffect(() => {
        const header = headerRef.current;
        const row = measureRef.current;
        const brand = brandRef.current;
        if (header == null || row == null || brand == null) return;

        const measure = () => {
            if (header.clientWidth < 200 || row.scrollWidth < 40) return;
            const styles = getComputedStyle(header);
            const available =
                header.clientWidth -
                parseFloat(styles.paddingLeft) -
                parseFloat(styles.paddingRight);
            const needed = row.scrollWidth + brand.offsetWidth + (languageRef.current?.offsetWidth ?? 0) + 100;
            const nextCompact = needed > available;
            setCompact(nextCompact);
            if (!nextCompact) setMenuOpen(false);
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(header);
        window.addEventListener("resize", measure);
        void document.fonts.ready.then(measure);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, [lang]);

    useEffect(() => {
        const syncHash = () => {
            const id = window.location.hash.replace("#", "");
            if (navItems.some((item) => item === id)) setCurrent(id);
        };
        syncHash();
        window.addEventListener("hashchange", syncHash);
        return () => window.removeEventListener("hashchange", syncHash);
    }, []);

    useEffect(() => {
        const updateCurrent = () => {
            const headerBottom =
                document.querySelector("header")?.getBoundingClientRect().bottom ?? 72;
            const offset = headerBottom + window.innerHeight * 0.35;
            const hashId = window.location.hash.replace("#", "");
            const hashHeading = hashId
                ? document.getElementById(`${hashId}-heading`)
                : null;
            if (hashHeading != null) {
                const top = hashHeading.getBoundingClientRect().top;
                if (top >= headerBottom - 4 && top < window.innerHeight - 24) {
                    setCurrent(hashId);
                    return;
                }
            }

            let next = "home";
            for (const item of navItems) {
                const heading = document.getElementById(`${item}-heading`);
                const section = heading ?? document.getElementById(item);
                if (section == null) continue;
                if (section.getBoundingClientRect().top - offset <= 0) {
                    next = item;
                }
            }
            setCurrent(next);
        };

        const updateAfterJump = () => {
            updateCurrent();
            window.setTimeout(updateCurrent, 450);
            window.setTimeout(updateCurrent, 1200);
        };

        updateCurrent();
        window.addEventListener("scroll", updateCurrent, { passive: true });
        window.addEventListener("scrollend", updateCurrent);
        window.addEventListener("hashchange", updateAfterJump);
        return () => {
            window.removeEventListener("scroll", updateCurrent);
            window.removeEventListener("scrollend", updateCurrent);
            window.removeEventListener("hashchange", updateAfterJump);
        };
    }, []);

    useEffect(() => {
        if (!menuOpen) return;

        const menu = document.getElementById(menuId);
        const focusables = menu?.querySelectorAll<HTMLElement>("a, button");
        focusables?.[0]?.focus();

        const onPointerDown = (event: PointerEvent) => {
            const target = event.target as Node;
            if (menu?.contains(target) || menuButtonRef.current?.contains(target)) return;
            setMenuOpen(false);
        };

        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setMenuOpen(false);
                menuButtonRef.current?.focus();
                return;
            }
            if (event.key !== "Tab" || focusables == null || focusables.length === 0) {
                return;
            }
            const items = [...focusables];
            const first = items[0];
            const last = items[items.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener("keydown", onKey);
        document.addEventListener("pointerdown", onPointerDown);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("pointerdown", onPointerDown);
        };
    }, [menuOpen, menuId]);

    const closeMenu = () => setMenuOpen(false);

    return (
        <header className="site-header" ref={headerRef}>
            <a className="brand" href="#home" ref={brandRef}>
                <img src="/images/logo.webp" alt="" width={128} height={128} />
                <span className="brand-name">{t.name.join(" ")}</span>
                <span className="visually-hidden">{t.home}</span>
            </a>

            <nav className="site-nav" aria-label={t.primaryNav}>
                <ul className="nav-row nav-measure" ref={measureRef} aria-hidden="true">
                    {navItems.map((item) => (
                        <li key={item}>
                            <a href={`#${item}`} tabIndex={-1}>
                                {t.nav[item]}
                            </a>
                        </li>
                    ))}
                </ul>
                {!compact && (
                    <ul className="nav-row">
                        {navItems.map((item) => (
                            <li key={item}>
                                <a
                                    href={`#${item}`}
                                    aria-current={current === item ? "true" : undefined}
                                >
                                    {t.nav[item]}
                                </a>
                            </li>
                        ))}
                    </ul>
                )}

                {compact && (
                    <>
                        <button
                            type="button"
                            className="menu-button"
                            ref={menuButtonRef}
                            aria-expanded={menuOpen}
                            aria-controls={menuId}
                            onClick={() => setMenuOpen((open) => !open)}
                        >
                            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
                            <span className="menu-label">{menuOpen ? t.close : t.menu}</span>
                        </button>
                        <div className={`nav-backdrop${menuOpen ? " is-open" : ""}`} aria-hidden="true" />
                        <ul className={`nav-menu${menuOpen ? " is-open" : ""}`} id={menuId} inert={!menuOpen}>
                            {navItems.map((item, index) => (
                                <li key={item} style={{ "--i": index } as CSSProperties}>
                                    <a
                                        href={`#${item}`}
                                        aria-current={current === item ? "true" : undefined}
                                        onClick={closeMenu}
                                    >
                                        <span className="nav-menu-index" aria-hidden="true">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                        {t.nav[item]}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </nav>
            <LanguageMenu ref={languageRef} />
        </header>
    );
};
