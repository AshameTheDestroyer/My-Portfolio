import { Star } from "lucide-react";
import { useRef, type CSSProperties, type FC } from "react";
import { Certificates } from "../components/Certificates";
import { ExternalLink } from "../components/ExternalLink";
import { SkillShowcase } from "../components/SkillShowcase";
import { useLanguage } from "../i18n/language";
import { useScene } from "../hooks/useScene";
import { asset, graphemes } from "../lib";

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
const hyphenate = (text: string) => text.replace(/\b[A-Z][A-Za-z]+\b/g, (word) => SOFT_HYPHENS[word] ?? word);

export const About: FC = () => {
    const ref = useRef<HTMLDivElement>(null);
    const carveRef = useRef<HTMLElement>(null);
    useScene(ref);
    useScene(carveRef);
    const { lang, t, content } = useLanguage();
    const { education, languages } = content;
    const [summaryStart, carved, summaryEnd] = content.summary;
    /* Arabic letters join, so the carved word stays whole there instead of splitting into capitals */
    const carveLetters = lang === "ar" ? [carved] : graphemes(carved.toLocaleUpperCase(lang));
    /* The word before the carve wraps with it, so a long carved word never leaves a stretched line */
    const start = summaryStart.trimEnd();
    const lead = start.slice(0, start.lastIndexOf(" ") + 1);
    const leadIn = start.slice(lead.length);

    return (
        <>
            <div className="about" ref={ref}>
                <div className="wrap about-grid">
                    <div className="about-character">
                        <img
                            src={asset("images/character/about.webp")}
                            width={630}
                            height={1314}
                            alt={t.aboutAlt}
                            loading="lazy"
                        />
                    </div>
                    <div className="about-copy">
                        <section id="about" aria-labelledby="about-heading">
                            <h2 id="about-heading">{t.nav.about}</h2>
                            <p className="lead">
                                {lang === "en" ? hyphenate(lead) : lead}
                                <span className="carve-keep">
                                    {leadIn}{" "}
                                    <strong className="carve" ref={carveRef}>
                                        <span className="visually-hidden">{carved}</span>
                                        <span className="carve-letters" aria-hidden="true">
                                            {carveLetters.map((letter, index) => (
                                                <span key={index} style={{ "--i": index } as CSSProperties}>
                                                    {letter}
                                                </span>
                                            ))}
                                        </span>
                                    </strong>
                                </span>
                                {lang === "en" ? hyphenate(summaryEnd) : summaryEnd}
                            </p>
                            <ul className="languages" aria-label={t.languages}>
                                {languages.map((language) => {
                                    const filled = language.cefr ? CEFR.indexOf(language.cefr) + 1 : CEFR.length;
                                    return (
                                        <li
                                            key={language.cefr ?? "native"}
                                            className={language.cefr ? undefined : "is-native"}
                                        >
                                            <strong>{language.name}</strong>
                                            <span className="language-badge">
                                                {language.cefr ?? (
                                                    <Star className="icon" fill="currentColor" aria-hidden="true" />
                                                )}
                                            </span>
                                            <span className="language-meter" aria-hidden="true">
                                                {CEFR.map((step, index) => (
                                                    <span
                                                        key={step}
                                                        className={index < filled ? "is-filled" : undefined}
                                                    />
                                                ))}
                                            </span>
                                            <span className="language-level">{language.level}</span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                        <section id="skills" aria-labelledby="skills-heading">
                            <h2 id="skills-heading">{t.nav.skills}</h2>
                            <SkillShowcase />
                        </section>
                    </div>
                </div>
            </div>

            <div className="wrap record">
                <section id="education" className="education" aria-labelledby="education-heading">
                    <div className="education-art" aria-hidden="true">
                        <img
                            className="education-diploma"
                            src={asset("images/education/diploma.webp")}
                            width={480}
                            height={279}
                            alt=""
                            loading="lazy"
                        />
                        <img
                            className="education-cap"
                            src={asset("images/education/cap.webp")}
                            width={480}
                            height={335}
                            alt=""
                            loading="lazy"
                        />
                    </div>
                    <div className="education-body">
                        <h2 id="education-heading">{t.nav.education}</h2>
                        <ol className="degrees">
                            {education.map((item) => {
                                const from = item.from.slice(0, 4);
                                const to = item.to?.slice(0, 4) ?? t.present;
                                return (
                                    <li key={item.from} className="degree">
                                        <p className="degree-years" aria-hidden="true">
                                            {from} <span>–</span> {to}
                                        </p>
                                        <h3>{item.degree}</h3>
                                        <p>
                                            <ExternalLink href={item.schoolHref} destination={item.destination}>
                                                {item.school}
                                            </ExternalLink>
                                        </p>
                                        <p className="quiet">{t.placeAndDates(item.dates, item.place)}</p>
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
