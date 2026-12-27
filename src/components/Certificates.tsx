import { BadgeCheck, ChevronDown, ChevronUp, FileText } from "lucide-react";
import { useRef, useState, type CSSProperties, type FC } from "react";
import { certificates, issuerIcons, type Certificate } from "../data/resume";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { formatDay } from "../i18n/dates";
import { useLanguage } from "../i18n/language";
import { asset, latinLang } from "../lib";
import { ExternalLink } from "./ExternalLink";
import { Tooltip } from "./Tooltip";

const pdfHref = (pdf: string) => (/^https?:/.test(pdf) ? pdf : asset(pdf));
const iconFor = (name: string) => asset(`images/issuers/${issuerIcons[name]}.webp`);
const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

const featured = certificates.filter((certificate) => certificate.featured);
const rest = certificates.filter((certificate) => !certificate.featured);
const restByYear = [...new Set(rest.map((certificate) => certificate.date.slice(0, 4)))].map(
    (year) => [year, rest.filter((certificate) => certificate.date.startsWith(year))] as const,
);

const Issuer: FC<{ certificate: Certificate }> = ({ certificate }) => {
    const { lang, t } = useLanguage();
    return (
        <>
            <bdi lang={latinLang(certificate.issuer, lang)}>{certificate.issuer}</bdi>
            {certificate.platform && (
                <span className="certificate-platform">
                    {" "}
                    {t.onPlatform} <bdi lang={latinLang(certificate.platform, lang)}>{certificate.platform}</bdi>
                </span>
            )}
        </>
    );
};

export const Certificates: FC = () => {
    const [open, setOpen] = useState(false);
    const sectionRef = useRef<HTMLElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const reducedMotion = useReducedMotion();
    const { lang, t } = useLanguage();
    const formatDate = (date: string) => formatDay(date, lang);

    /* The list collapses from far below, so the reader is brought back to the top of the section */
    const hide = () => {
        setOpen(false);
        toggleRef.current?.focus({ preventScroll: true });
        sectionRef.current?.scrollIntoView({ block: "start", behavior: reducedMotion ? "auto" : "smooth" });
    };

    return (
        <section ref={sectionRef} id="certificates" aria-labelledby="certificates-heading">
            <div className="certificates-head">
                <h2 id="certificates-heading">{t.nav.certificates}</h2>
                <p className="quiet">
                    {t.certificatesSummary(certificates.length, certificates.at(-1)?.date.slice(0, 4) ?? "", featured.length)}
                </p>
            </div>
            <ul className="certificates-top">
                {featured.map((certificate, position) => (
                    <li key={certificate.title} className="certificate" style={{ "--i": position } as CSSProperties}>
                        <img className="certificate-icon" src={iconFor(certificate.issuer)} width={160} height={160} alt="" loading="lazy" />
                        <p className="certificate-issuer">
                            <Issuer certificate={certificate} />
                        </p>
                        <h3>
                            <bdi lang={latinLang(certificate.title, lang)}>{certificate.title}</bdi>
                        </h3>
                        <p className="quiet">
                            <time dateTime={certificate.date}>{formatDate(certificate.date)}</time>
                        </p>
                        {(certificate.pdf || certificate.verifyUrl) && (
                            <p className="certificate-links">
                                {certificate.pdf && (
                                    <ExternalLink href={pdfHref(certificate.pdf)} destination={t.pdfOf(certificate.title)} icon={FileText}>
                                        {t.pdf}
                                    </ExternalLink>
                                )}
                                {certificate.verifyUrl && (
                                    <ExternalLink
                                        href={certificate.verifyUrl}
                                        destination={t.verifiedOn(certificate.title, hostOf(certificate.verifyUrl))}
                                        icon={BadgeCheck}
                                    >
                                        {t.verify}
                                    </ExternalLink>
                                )}
                            </p>
                        )}
                    </li>
                ))}
            </ul>

            <button
                ref={toggleRef}
                type="button"
                className="certificates-toggle"
                aria-expanded={open}
                aria-controls="certificates-more"
                onClick={() => setOpen((value) => !value)}
            >
                {open ? t.hideOthers : t.showOthers}
                <span className="certificates-count">{rest.length}</span>
                <ChevronDown className="icon" aria-hidden="true" />
            </button>

            <div id="certificates-more" className="certificates-more" data-open={open} inert={!open}>
                <div className="certificates-more-inner">
                    <ol className="certificates-timeline">
                        {restByYear.map(([year, list]) => (
                            <li key={year} className="certificates-year">
                                <h3>{year}</h3>
                                <ul>
                                    {list.map((certificate) => (
                                        <li key={certificate.title} style={{ "--i": Math.min(rest.indexOf(certificate), 14) } as CSSProperties}>
                                            <img src={iconFor(certificate.issuer)} width={160} height={160} alt="" loading="lazy" />
                                            <div>
                                                <p className="certificate-title">
                                                    <bdi lang={latinLang(certificate.title, lang)}>{certificate.title}</bdi>
                                                </p>
                                                <p className="quiet certificate-meta">
                                                    <Issuer certificate={certificate} />
                                                    {lang === "ar" ? <span className="visually-hidden">، </span> : ", "}
                                                    <time dateTime={certificate.date}>{formatDate(certificate.date)}</time>
                                                </p>
                                            </div>
                                            <span className="certificate-actions">
                                                {certificate.pdf && (
                                                    <Tooltip content={t.openPdf}>
                                                        <a href={pdfHref(certificate.pdf)} target="_blank" rel="noreferrer noopener">
                                                            <FileText className="icon" aria-hidden="true" />
                                                            <span className="visually-hidden">
                                                                {t.pdfOf(certificate.title)}
                                                                {t.opensInNewTab}
                                                            </span>
                                                        </a>
                                                    </Tooltip>
                                                )}
                                                {certificate.verifyUrl && (
                                                    <Tooltip content={t.verifyOn(hostOf(certificate.verifyUrl))}>
                                                        <a href={certificate.verifyUrl} target="_blank" rel="noreferrer noopener">
                                                            <BadgeCheck className="icon" aria-hidden="true" />
                                                            <span className="visually-hidden">
                                                                {t.verifyTitleOn(certificate.title, hostOf(certificate.verifyUrl))}
                                                                {t.opensInNewTab}
                                                            </span>
                                                        </a>
                                                    </Tooltip>
                                                )}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ol>
                    <div className="certificates-hide-bar">
                        <button type="button" className="certificates-toggle certificates-hide" aria-controls="certificates-more" onClick={hide}>
                            {t.hide}
                            <span className="visually-hidden">{t.theOthers}</span>
                            <ChevronUp className="icon" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};
