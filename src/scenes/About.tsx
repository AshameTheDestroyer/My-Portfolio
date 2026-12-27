import { Star } from "lucide-react";
import { useRef, type CSSProperties, type FC } from "react";
import { Certificates } from "../components/Certificates";
import { ExternalLink } from "../components/ExternalLink";
import { SkillShowcase } from "../components/SkillShowcase";
import { education, languages, summary } from "../data/resume";
import { useScene } from "../hooks/useScene";
import { asset } from "../lib";

const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"];
/* Browsers never hyphenate capitalised words, so the long ones get soft hyphens to keep the justified lines even */
const SOFT_HYPHENS: Record<string, string> = {
    Dedicated: "Dedi\u00ADcated",
    Engineer: "Engi\u00ADneer",
    Development: "Devel\u00ADopment",
    Proficient: "Profi\u00ADcient",
    TypeScript: "Type\u00ADScript",
    MongoDB: "Mongo\u00ADDB",
    Committed: "Com\u00ADmitted",
};
const [summaryStart, summaryEnd] = summary.replace(/\b[A-Z][A-Za-z]+\b/g, (word) => SOFT_HYPHENS[word] ?? word).split(/\bcarve\b/);

export const About: FC = () => {
    const ref = useRef<HTMLDivElement>(null);
    const carveRef = useRef<HTMLElement>(null);
    useScene(ref);
    useScene(carveRef);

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
                            <ul className="languages" aria-label="Languages">
                                {languages.map((language) => {
                                    const filled = language.cefr ? CEFR.indexOf(language.cefr) + 1 : CEFR.length;
                                    return (
                                        <li key={language.name} className={language.cefr ? undefined : "is-native"}>
                                            <strong>{language.name}</strong>
                                            <span className="language-badge">
                                                {language.cefr ?? <Star className="icon" fill="currentColor" aria-hidden="true" />}
                                            </span>
                                            <span className="language-meter" aria-hidden="true">
                                                {CEFR.map((step, index) => (
                                                    <span key={step} className={index < filled ? "is-filled" : undefined} />
                                                ))}
                                            </span>
                                            <span className="language-level">{language.level}</span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                        <section id="skills" aria-labelledby="skills-heading">
                            <h2 id="skills-heading">Skills</h2>
                            <SkillShowcase />
                        </section>
                    </div>
                </div>
            </div>

            <div className="wrap record">
                <section id="education" className="education" aria-labelledby="education-heading">
                    <div className="education-art" aria-hidden="true">
                        <img className="education-diploma" src={asset("images/education/diploma.webp")} width={480} height={279} alt="" loading="lazy" />
                        <img className="education-cap" src={asset("images/education/cap.webp")} width={480} height={335} alt="" loading="lazy" />
                    </div>
                    <div className="education-body">
                        <h2 id="education-heading">Education</h2>
                        <ol className="degrees">
                            {education.map((item) => {
                                const [from, to = "Present"] = item.dates.match(/\d{4}/g) ?? [];
                                return (
                                    <li key={item.school} className="degree">
                                        <p className="degree-years" aria-hidden="true">
                                            {from} <span>–</span> {to}
                                        </p>
                                        <h3>{item.degree}</h3>
                                        <p>
                                            <ExternalLink href={item.schoolHref} destination={item.destination}>
                                                {item.school}
                                            </ExternalLink>
                                        </p>
                                        <p className="quiet">
                                            {item.dates}, {item.place}
                                        </p>
                                        {item.detail && <p className="degree-grade">{item.detail}</p>}
                                    </li>
                                );
                            })}
                        </ol>
                    </div>
                </section>
                <Certificates />
            </div>
        </>
    );
};
