import { useEffect, useRef, useState, type FC, type RefObject } from "react";
import { ExternalLink } from "../components/ExternalLink";
import { Figurine } from "../components/Figurine";
import { certificates, education, languages, skillGroups, summary } from "../data/resume";
import { useScene } from "../hooks/useScene";
import { asset } from "../lib";

const INITIAL_CERTIFICATES = 5;

/** Fade the sticky about figure as its sheet leaves, so a sliced body or pedestal does not sit above Education. */
const useAboutLeave = (ref: RefObject<HTMLDivElement | null>) => {
    useEffect(() => {
        const about = ref.current;
        if (about == null) return;
        const figure = about.querySelector<HTMLElement>(".about-character");
        if (figure == null) return;

        const stacked = window.matchMedia("(max-width: 820px)");
        let frame = 0;

        const apply = () => {
            frame = 0;
            if (stacked.matches) {
                figure.style.removeProperty("opacity");
                return;
            }
            const heading = document.getElementById("education-heading");
            if (heading == null) {
                figure.style.opacity = "1";
                return;
            }
            const top = heading.getBoundingClientRect().top;
            const end = window.innerHeight;
            const start = end + 96;
            const opacity = Math.max(0, Math.min(1, (top - end) / Math.max(start - end, 1)));
            figure.style.opacity = opacity.toFixed(3);
        };

        const schedule = () => {
            if (frame !== 0) return;
            frame = requestAnimationFrame(apply);
        };

        apply();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        stacked.addEventListener("change", schedule);
        return () => {
            if (frame !== 0) cancelAnimationFrame(frame);
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            stacked.removeEventListener("change", schedule);
            figure.style.removeProperty("opacity");
        };
    }, [ref]);
};

export const About: FC = () => {
    const ref = useRef<HTMLDivElement>(null);
    useScene(ref);
    useAboutLeave(ref);
    const [showAll, setShowAll] = useState(false);

    return (
        <>
            <div className="about" ref={ref}>
                <div className="wrap about-grid">
                    <div className="about-character">
                        <Figurine
                            src={asset("images/character/06-about-skills.png")}
                            alt="Clay figurine of Hashem standing with a laptop, for About and Skills"
                            pose="about"
                        />
                    </div>
                    <div className="about-copy">
                        <section id="about" aria-labelledby="about-heading">
                            <h2 id="about-heading">About</h2>
                            <p className="lead">{summary}</p>
                            <ul className="languages">
                                {languages.map((language) => {
                                    const [name, level] = language.replace(/\.$/, "").split(": ");
                                    return (
                                        <li key={name}>
                                            <strong>{name}</strong> {level}
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                        <section id="skills" aria-labelledby="skills-heading">
                            <div className="skills-character">
                                <Figurine
                                    src={asset("images/character/06-about-skills.png")}
                                    alt="Clay figurine of Hashem standing with a laptop, for About and Skills"
                                    pose="about"
                                />
                            </div>
                            <h2 id="skills-heading">Skills</h2>
                            <dl className="skills">
                                {skillGroups.map((group) => (
                                    <div key={group.name}>
                                        <dt>{group.name}</dt>
                                        <dd>{group.items.replace(/\.$/, "")}</dd>
                                    </div>
                                ))}
                            </dl>
                        </section>
                    </div>
                </div>
            </div>

            <div className="wrap record">
                <section id="education" aria-labelledby="education-heading">
                    <h2 id="education-heading">Education</h2>
                    {education.map((item) => (
                        <div key={item.school} className="school">
                            <h3>{item.degree}</h3>
                            <p>
                                <ExternalLink href={item.schoolHref} destination={item.destination}>
                                    {item.school}
                                </ExternalLink>
                            </p>
                            <p className="quiet">
                                {item.dates}
                                {item.detail && <>. {item.detail}</>}
                            </p>
                        </div>
                    ))}
                </section>
                <section id="certificates" aria-labelledby="certificates-heading">
                    <h2 id="certificates-heading">Certificates</h2>
                    <ul className="certificates">
                        {(showAll ? certificates : certificates.slice(0, INITIAL_CERTIFICATES)).map((certificate) => (
                            <li key={`${certificate.name}-${certificate.date}`}>
                                <span>{certificate.name}</span>
                                <span className="quiet">
                                    {certificate.issuer}, {certificate.date}
                                </span>
                            </li>
                        ))}
                    </ul>
                    {certificates.length > INITIAL_CERTIFICATES && (
                        <button type="button" className="text-button" aria-expanded={showAll} onClick={() => setShowAll((all) => !all)}>
                            {showAll ? "Show fewer" : `Show all ${certificates.length} certificates`}
                        </button>
                    )}
                </section>
            </div>
        </>
    );
};
