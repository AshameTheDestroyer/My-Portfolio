import { FileText, Github, Linkedin, MapPin, MessageCircle, Phone } from "lucide-react";
import { Fragment, useEffect, useRef, useState, type FC } from "react";
import { ExternalLink } from "../components/ExternalLink";
import { links } from "../data/resume";
import { useScene } from "../hooks/useScene";
import { asset } from "../lib";

const address = links.email.replace("mailto:", "");

const call = [[{ text: "Let's build" }], [{ text: "something " }, { text: "together!", gold: true }]];
const callText = call.map((line) => line.map((part) => part.text).join("")).join(" ");
const callLetters = call.flat().map((part) => part.text).join("");
const callLength = callLetters.length;
const firstLineLength = call[0].reduce((sum, part) => sum + part.text.length, 0);

const typingDelay = (typed: number) =>
    typed === 0 ? 260 : typed === firstLineLength ? 420 : callLetters[typed - 1] === " " ? 120 : 70;

/**
 * Types the heading in once it scrolls into view, one fully drawn letter at a time.
 * Letters not typed yet are hidden but keep their place, so both lines hold their size from the start.
 */
const TypedCall: FC<{ reduced: boolean }> = ({ reduced }) => {
    const ref = useRef<HTMLHeadingElement>(null);
    const [typed, setTyped] = useState(-1);
    const shown = reduced ? callLength : typed;

    useEffect(() => {
        const heading = ref.current;
        if (heading == null || reduced) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) setTyped((value) => (value < 0 ? 0 : value));
                else if (entry.boundingClientRect.top > (entry.rootBounds?.bottom ?? innerHeight)) setTyped(-1);
            },
            { rootMargin: "0px 0px -25% 0px", threshold: 1 },
        );
        observer.observe(heading);
        return () => observer.disconnect();
    }, [reduced]);

    useEffect(() => {
        if (reduced || typed < 0 || typed >= callLength) return;
        const timer = window.setTimeout(() => setTyped(typed + 1), typingDelay(typed));
        return () => window.clearTimeout(timer);
    }, [typed, reduced]);

    const caret = reduced ? null : <span className={`caret${shown >= callLength ? " is-done" : ""}`} />;
    let index = 0;
    return (
        <h2 id="contact-heading" className="contact-call" ref={ref} aria-label={callText}>
            {call.map((line, row) => (
                <span key={row} aria-hidden="true">
                    {line.map((part) => {
                        const letters = [...part.text].map((letter) => {
                            const at = index++;
                            return (
                                <Fragment key={at}>
                                    {shown === 0 && at === 0 && caret}
                                    <span className={at < shown ? undefined : "is-untyped"}>{letter}</span>
                                    {at === shown - 1 && caret}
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
    const reduced = useScene(ref);
    const [copied, setCopied] = useState("");

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(address);
            setCopied("Copied");
        } catch {
            setCopied("Select the address to copy it");
        }
        window.setTimeout(() => setCopied(""), 2500);
    };

    return (
        <section id="contact" className="contact" ref={ref} aria-labelledby="contact-heading">
            <div className="wrap contact-grid">
                <div className="contact-copy">
                    <TypedCall reduced={reduced} />
                    <h3 className="contact-title">Contact me</h3>
                    <p className="address">
                        <a href={links.email}>
                            hashem.wannous
                            <wbr />
                            @gmail.com
                        </a>
                    </p>
                    <p className="actions">
                        <button type="button" className="button" onClick={copy}>
                            Copy email
                        </button>
                        <ExternalLink href={links.whatsapp} destination="wa.me/963947233978" icon={MessageCircle}>
                            WhatsApp
                        </ExternalLink>
                        <a href="tel:+963947233978">
                            <Phone className="icon icon-lead" aria-hidden="true" />
                            +963 947 233 978
                        </a>
                        <span role="status">{copied}</span>
                    </p>
                    <p className="actions">
                        <ExternalLink href={links.linkedin} destination="linkedin.com/in/ashamethedestroyer" icon={Linkedin}>
                            LinkedIn
                        </ExternalLink>
                        <ExternalLink href={links.github} destination="github.com/AshameTheDestroyer" icon={Github}>
                            GitHub
                        </ExternalLink>
                        <ExternalLink href={asset(links.resume)} destination="Resume PDF" icon={FileText}>
                            Resume PDF
                        </ExternalLink>
                        <ExternalLink href={links.maps} destination="Google Maps" icon={MapPin}>
                            Damascus, Syria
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
