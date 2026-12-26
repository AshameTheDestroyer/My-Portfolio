import { FileText, Github, Linkedin } from "lucide-react";
import { useRef, type FC } from "react";
import { ExternalLink } from "../components/ExternalLink";
import { links } from "../data/resume";
import { useScene } from "../hooks/useScene";
import { asset } from "../lib";

export const Opening: FC = () => {
    const ref = useRef<HTMLElement>(null);
    const reduced = useScene(ref);

    return (
        <section id="home" className={`opening${reduced ? " is-still" : ""}`} ref={ref} aria-labelledby="home-heading">
            <div className="stage">
                <h1 id="home-heading">
                    <span className="name-first">Hashem</span> <span className="name-last">Wannous</span>
                </h1>
                <img
                    className="opening-character"
                    src={asset("images/character/hero.webp")}
                    width={630}
                    height={900}
                    alt="Clay figurine of Hashem in a green hoodie, working on a laptop"
                    fetchPriority="high"
                />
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
