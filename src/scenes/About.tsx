import { useRef, useState, type CSSProperties, type FC } from "react";
import { ExternalLink } from "../components/ExternalLink";
import { certificates, education, languages, skillGroups, summary } from "../data/resume";
import { useScene } from "../hooks/useScene";
import { asset } from "../lib";

const INITIAL_CERTIFICATES = 5;
const [summaryStart, summaryEnd] = summary.split(/\bcarve\b/);

export const About: FC = () => {
    const ref = useRef<HTMLDivElement>(null);
    const carveRef = useRef<HTMLElement>(null);
    useScene(ref);
    useScene(carveRef);
    const [showAll, setShowAll] = useState(false);

    return (
        <>
            <div className="about" ref={ref}>
                <div className="wrap about-grid">
                    <div className="about-character">
                        <img
                            src={asset("images/character/about.webp")}
                            width={630}
                            height={1314}
                            alt="Clay figurine of Hashem in a black hoodie and jeans, walking in with his backpack and raising a hand in a relaxed hello"
                            loading="lazy"
                        />
                    </div>
                    <div className="about-copy">
                        <section id="about" aria-labelledby="about-heading">
                            <h2 id="about-heading">About</h2>
                            <p className="lead">
                                {summaryStart}
                                <strong className="carve" ref={carveRef}>
                                    <span className="visually-hidden">carve</span>
                                    <span className="carve-letters" aria-hidden="true">
                                        {[..."CARVE"].map((letter, index) => (
                                            <span key={index} style={{ "--i": index } as CSSProperties}>
                                                {letter}
                                            </span>
                                        ))}
                                    </span>
                                </strong>
                                {summaryEnd}
                            </p>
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
