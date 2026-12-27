import { FileText, Github, Linkedin, MapPin, MessageCircle, Phone } from "lucide-react";
import { Fragment, useCallback, useRef, useState, type FC, type RefObject } from "react";
import { ExternalLink } from "../components/ExternalLink";
import { Tooltip } from "../components/Tooltip";
import { links } from "../data/resume";
import { useLanguage } from "../i18n/language";
import type { Strings } from "../i18n/strings";
import { useScene } from "../hooks/useScene";
import { asset, clamp, graphemes, latinLang } from "../lib";

const address = links.email.replace("mailto:", "");

const callText = (call: Strings["call"]) => call.map((line) => line.map((part) => part.text).join("")).join(" ");
const callLength = (call: Strings["call"]) => call.flat().reduce((sum, part) => sum + graphemes(part.text).length, 0);

/** Where the heading's top starts typing and where it is done, as fractions of the screen height */
const typingFrom = 0.92;
const typingTo = 1 / 3;

/**
 * The heading, typed as far as `shown` letters, each fully drawn, with a caret after the last one.
 * Letters not typed yet are hidden but keep their place, so both lines hold their size from the start.
 */
const TypedCall: FC<{ shown: number; caret: boolean; headingRef: RefObject<HTMLHeadingElement | null> }> = ({
    shown,
    caret,
    headingRef,
}) => {
    const { call } = useLanguage().t;
    const mark = caret && shown > 0 ? <span className={`caret${shown >= callLength(call) ? " is-done" : ""}`} /> : null;
    let index = 0;
    return (
        <h2 id="contact-heading" className="contact-call" ref={headingRef} aria-label={callText(call)}>
            {call.map((line, row) => (
                <span key={row} aria-hidden="true">
                    {line.map((part) => {
                        const letters = graphemes(part.text).map((letter) => {
                            const at = index++;
                            return (
                                <Fragment key={at}>
                                    <span className={at < shown ? undefined : "is-untyped"}>{letter}</span>
                                    {at === shown - 1 && mark}
                                </Fragment>
                            );
                        });
                        return part.gold ? <em key={part.text}>{letters}</em> : <Fragment key={part.text}>{letters}</Fragment>;
                    })}
                </span>
            ))}
        </h2>
    );
};

export const Contact: FC = () => {
    const ref = useRef<HTMLElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);
    const [typed, setTyped] = useState(0);
    const { lang, t } = useLanguage();
    const total = callLength(t.call);

    /*
     * Typed by scroll, not by time: the eased --enter of the section places the heading on screen,
     * and the letters follow it from typingFrom down the screen to typingTo, both ways.
     */
    const type = useCallback((_pin: number, enter: number) => {
        const section = ref.current;
        const title = heading.current;
        if (section == null || title == null) return;
        const height = window.innerHeight;
        const top = height * (1 - enter) + title.getBoundingClientRect().top - section.getBoundingClientRect().top;
        const progress = clamp((height * typingFrom - top) / (height * (typingFrom - typingTo)));
        setTyped(Math.floor(progress * total));
    }, [total]);
    const reduced = useScene(ref, type);
    const [copied, setCopied] = useState("");

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(address);
            setCopied(t.copied);
        } catch {
            setCopied(t.selectToCopy);
        }
        window.setTimeout(() => setCopied(""), 2500);
    };

    return (
        <section id="contact" className="contact" ref={ref} aria-labelledby="contact-heading">
            <div className="wrap contact-grid">
                <div className="contact-copy">
                    <TypedCall shown={reduced ? total : Math.min(typed, total)} caret={!reduced} headingRef={heading} />
                    <h3 className="contact-title">{t.contactMe}</h3>
                    <p className="address">
                        <a href={links.email} lang={latinLang(address, lang)}>
                            hashem.wannous
                            <wbr />
                            @gmail.com
                        </a>
                    </p>
                    <p className="actions">
                        <button type="button" className="button" onClick={copy}>
                            {t.copyEmail}
                        </button>
                        <ExternalLink href={links.whatsapp} destination="wa.me/963947233978" icon={MessageCircle}>
                            WhatsApp
                        </ExternalLink>
                        <Tooltip content={t.phoneCall}>
                            <a href="tel:+963947233978">
                                <Phone className="icon icon-lead" aria-hidden="true" />
                                <bdi dir="ltr">+963 947 233 978</bdi>
                            </a>
                        </Tooltip>
                        <span role="status">{copied}</span>
                    </p>
                    <p className="actions">
                        <ExternalLink href={links.linkedin} destination="linkedin.com/in/ashamethedestroyer" icon={Linkedin}>
                            LinkedIn
                        </ExternalLink>
                        <ExternalLink href={links.github} destination="github.com/AshameTheDestroyer" icon={Github}>
                            GitHub
                        </ExternalLink>
                        <ExternalLink href={asset(links.resume)} destination={t.resumePdf} icon={FileText}>
                            {t.resumePdf}
                        </ExternalLink>
                        <ExternalLink href={links.maps} destination="Google Maps" icon={MapPin}>
                            {t.city}
                        </ExternalLink>
                    </p>
                </div>
                <img
                    className="contact-character"
                    src={asset("images/character/contact.webp")}
                    width={630}
                    height={759}
                    alt=""
                    loading="lazy"
                />
            </div>
        </section>
    );
};
