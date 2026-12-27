import { ChevronDown, Languages } from "lucide-react";
import { useEffect, useId, useRef, useState, type FC, type KeyboardEvent, type Ref } from "react";
import { useLanguage } from "../i18n/language";
import { LANG_NAMES, LANGS } from "../i18n/languages";
import { languageHref } from "../i18n/route";

/** The language switcher: real links to each language's address, switched in place without a reload. */
export const LanguageMenu: FC<{ ref?: Ref<HTMLDivElement> }> = ({ ref }) => {
    const { lang, t, setLang } = useLanguage();
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const listId = useId();

    useEffect(() => {
        if (!open) return;
        const onPointerDown = (event: PointerEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
        };
        const onKey = (event: globalThis.KeyboardEvent) => {
            if (event.key !== "Escape") return;
            setOpen(false);
            buttonRef.current?.focus();
        };
        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const onListKey = (event: KeyboardEvent<HTMLUListElement>) => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        const items = [...event.currentTarget.querySelectorAll("a")];
        const at = items.indexOf(document.activeElement as HTMLAnchorElement);
        items[(at + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
    };

    return (
        <div
            className="lang-menu"
            ref={(node) => {
                rootRef.current = node;
                if (typeof ref === "function") ref(node);
                else if (ref) ref.current = node;
            }}
        >
            <button
                type="button"
                className="lang-button"
                ref={buttonRef}
                aria-expanded={open}
                aria-controls={listId}
                onClick={() => setOpen((value) => !value)}
            >
                <Languages className="icon" aria-hidden="true" />
                <span aria-hidden="true">{lang.toUpperCase()}</span>
                <span className="visually-hidden">
                    {t.language}: {LANG_NAMES[lang]}
                </span>
                <ChevronDown className="icon lang-chevron" aria-hidden="true" />
            </button>
            <ul className={`lang-list${open ? " is-open" : ""}`} id={listId} inert={!open} onKeyDown={onListKey}>
                {LANGS.map((code) => (
                    <li key={code}>
                        <a
                            href={languageHref(code)}
                            hrefLang={code}
                            aria-current={code === lang ? "true" : undefined}
                            onClick={(event) => {
                                event.preventDefault();
                                setOpen(false);
                                setLang(code);
                                buttonRef.current?.focus();
                            }}
                        >
                            <span className="lang-code" aria-hidden="true">
                                {code.toUpperCase()}
                            </span>
                            <bdi lang={code}>{LANG_NAMES[code]}</bdi>
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
};
