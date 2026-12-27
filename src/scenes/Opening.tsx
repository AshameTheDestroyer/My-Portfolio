import { FileText, Github, Linkedin } from "lucide-react";
import { useEffect, useRef, useState, type FC } from "react";
import { ExternalLink } from "../components/ExternalLink";
import { links } from "../data/resume";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useScene } from "../hooks/useScene";
import { asset } from "../lib";

/**
 * A glowing emblem on the laptop's lid, lit like the real laptop's: three zones that cycle through RGB.
 * Drawn in the image's own pixel space (630 x 900), so it stays on the lid at every size.
 * The matrix lays it flat on the lid's plane; one unit is a millimetre of a 360 x 225 lid.
 */
const LidLogo: FC = () => (
    <svg className="lid-logo" viewBox="0 0 630 900" aria-hidden="true" focusable="false">
        <defs>
            <filter id="lid-logo-glow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="wide" />
                <feGaussianBlur in="SourceGraphic" stdDeviation="0.8" result="near" />
                <feMerge>
                    <feMergeNode in="wide" />
                    <feMergeNode in="wide" />
                    <feMergeNode in="near" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        </defs>
        <g transform="matrix(0.55 -0.0944 -0.16 0.7644 489 597)">
            <g transform="scale(0.4) translate(-50 -45)" filter="url(#lid-logo-glow)" fill="none" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
                <g className="lid-zone" stroke="currentColor">
                    <path d="M6 2 22 58M24 24l14 46" />
                </g>
                <g className="lid-zone" stroke="currentColor">
                    <path d="M40 34l10 52 10-52" />
                </g>
                <g className="lid-zone" stroke="currentColor">
                    <path d="M94 2 78 58M76 24 62 70" />
                </g>
            </g>
        </g>
    </svg>
);

const NAME = ["Hashem", "Wannous"] as const;
const LETTERS = NAME.join("").length;
const TYPED_KEY = "home-name-typed";
const START_DELAY = 350;
const FONT_WAIT_MS = 1000;
const LETTER_MS = 85;
/* The gap between the two words, as a number of letters' time */
const WORD_PAUSE = 2;

const typedBefore = () => {
    try {
        return sessionStorage.getItem(TYPED_KEY) != null;
    } catch {
        return false;
    }
};

/**
 * The name types itself once, when the site first opens in a tab. Every letter is laid out from the start and only
 * hidden until its turn, so nothing moves while it types.
 */
const TypedName: FC = () => {
    const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
    const [skip] = useState(() => reduced || typedBefore());
    const [count, setCount] = useState(skip ? LETTERS : 0);

    useEffect(() => {
        if (skip) return;
        try {
            sessionStorage.setItem(TYPED_KEY, "1");
        } catch {
            /* Private modes may refuse storage; the name then types again next time */
        }
        /* Each letter waits for the one before it, so a busy first load slows the typing instead of skipping it */
        let timer = 0;
        let cancelled = false;
        const type = (shown: number) => {
            setCount(shown);
            if (shown === LETTERS) return;
            const wait = LETTER_MS * (shown === NAME[0].length ? WORD_PAUSE + 1 : 1);
            timer = window.setTimeout(() => type(shown + 1), wait);
        };
        /* Typed in the final font, so no letter changes shape halfway, but never held back by a slow font for long */
        const font = document.fonts.load("800 1em Figtree").catch(() => undefined);
        const fallback = new Promise((resolve) => window.setTimeout(resolve, FONT_WAIT_MS));
        Promise.race([font, fallback]).then(() => {
            if (!cancelled) timer = window.setTimeout(() => type(1), START_DELAY);
        });
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [skip]);

    let index = 0;
    const word = (text: string) =>
        [...text].map((letter) => {
            const position = index++;
            return (
                <span key={position} className="typed-letter" data-on={position < count} data-caret={position === count || undefined}>
                    {letter}
                </span>
            );
        });

    return (
        <h1 id="home-heading" aria-label={NAME.join(" ")}>
            <span className="name-first" aria-hidden="true">
                {word(NAME[0])}
            </span>{" "}
            <span className="name-last" aria-hidden="true">
                {word(NAME[1])}
            </span>
        </h1>
    );
};

export const Opening: FC = () => {
    const ref = useRef<HTMLElement>(null);
    const reduced = useScene(ref);

    return (
        <section id="home" className={`opening${reduced ? " is-still" : ""}`} ref={ref} aria-labelledby="home-heading">
            <div className="stage">
                <TypedName />
                <div className="opening-character">
                    <img
                        src={asset("images/character/hero.webp")}
                        width={630}
                        height={900}
                        alt="Clay figurine of Hashem in a green hoodie, working on an Acer Predator Helios Neo 16S AI laptop"
                        fetchPriority="high"
                    />
                    <LidLogo />
                </div>
                <div className="opening-foot">
                    <p>Software Engineer and Full-Stack Developer – Damascus, Syria</p>
                    <p className="actions">
                        <a className="button" href="#projects">
                            View projects
                        </a>
                        <ExternalLink href={asset(links.resume)} destination="Resume PDF" icon={FileText}>
                            Resume
                        </ExternalLink>
                        <ExternalLink href={links.github} destination="github.com/AshameTheDestroyer" icon={Github}>
                            GitHub
                        </ExternalLink>
                        <ExternalLink href={links.linkedin} destination="linkedin.com/in/ashamethedestroyer" icon={Linkedin}>
                            LinkedIn
                        </ExternalLink>
                    </p>
                </div>
            </div>
        </section>
    );
};
