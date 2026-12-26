import { FileText, Github, Linkedin } from "lucide-react";
import { useRef, type FC } from "react";
import { ExternalLink } from "../components/ExternalLink";
import { links } from "../data/resume";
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
        <g transform="matrix(0.6091 -0.1253 -0.1878 0.819 499.91 586.25)">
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

export const Opening: FC = () => {
    const ref = useRef<HTMLElement>(null);
    const reduced = useScene(ref);

    return (
        <section id="home" className={`opening${reduced ? " is-still" : ""}`} ref={ref} aria-labelledby="home-heading">
            <div className="stage">
                <h1 id="home-heading">
                    <span className="name-first">Hashem</span> <span className="name-last">Wannous</span>
                </h1>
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
