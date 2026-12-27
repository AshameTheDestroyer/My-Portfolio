import { BadgeCheck, ChevronDown, FileText } from "lucide-react";
import { useState, type CSSProperties, type FC } from "react";
import { certificates, issuerIcons, type Certificate } from "../data/resume";
import { asset } from "../lib";
import { ExternalLink } from "./ExternalLink";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const formatDate = (date: string) => {
    const [year, month, day] = date.split("-").map(Number);
    return `${day} ${MONTHS[month - 1]} ${year}`;
};

const pdfHref = (pdf: string) => (/^https?:/.test(pdf) ? pdf : asset(pdf));
const iconFor = (name: string) => asset(`images/issuers/${issuerIcons[name]}.webp`);
const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

const featured = certificates.filter((certificate) => certificate.featured);
const rest = certificates.filter((certificate) => !certificate.featured);
const restByYear = [...new Set(rest.map((certificate) => certificate.date.slice(0, 4)))].map(
    (year) => [year, rest.filter((certificate) => certificate.date.startsWith(year))] as const,
);

const Issuer: FC<{ certificate: Certificate }> = ({ certificate }) => (
    <>
        {certificate.issuer}
        {certificate.platform && <span className="certificate-platform"> on {certificate.platform}</span>}
    </>
);

export const Certificates: FC = () => {
    const [open, setOpen] = useState(false);

    return (
        <section id="certificates" aria-labelledby="certificates-heading">
            <div className="certificates-head">
                <h2 id="certificates-heading">Certificates</h2>
                <p className="quiet">
                    {certificates.length} earned since {certificates.at(-1)?.date.slice(0, 4)}, {featured.length} highlighted
                </p>
            </div>
            <ul className="certificates-top">
                {featured.map((certificate, position) => (
                    <li key={certificate.title} className="certificate" style={{ "--i": position } as CSSProperties}>
                        <img className="certificate-icon" src={iconFor(certificate.issuer)} width={160} height={160} alt="" loading="lazy" />
                        <p className="certificate-issuer">
                            <Issuer certificate={certificate} />
                        </p>
                        <h3>{certificate.title}</h3>
                        <p className="quiet">
                            <time dateTime={certificate.date}>{formatDate(certificate.date)}</time>
                        </p>
                        {(certificate.pdf || certificate.verifyUrl) && (
                            <p className="certificate-links">
                                {certificate.pdf && (
                                    <ExternalLink href={pdfHref(certificate.pdf)} destination={`${certificate.title}, PDF`} icon={FileText}>
                                        PDF
                                    </ExternalLink>
                                )}
                                {certificate.verifyUrl && (
                                    <ExternalLink
                                        href={certificate.verifyUrl}
                                        destination={`${certificate.title}, verified on ${hostOf(certificate.verifyUrl)}`}
                                        icon={BadgeCheck}
                                    >
                                        Verify
                                    </ExternalLink>
                                )}
                            </p>
                        )}
                    </li>
                ))}
            </ul>

            <button
                type="button"
                className="certificates-toggle"
                aria-expanded={open}
                aria-controls="certificates-more"
                onClick={() => setOpen((value) => !value)}
            >
                {open ? "Hide the other certificates" : "Show the other certificates"}
                <span className="certificates-count">{rest.length}</span>
                <ChevronDown className="icon" aria-hidden="true" />
            </button>

            <div id="certificates-more" className="certificates-more" data-open={open} inert={!open}>
                <div className="certificates-more-inner">
                    {restByYear.map(([year, list]) => (
                        <div key={year} className="certificates-year">
                            <h3>{year}</h3>
                            <ul>
                                {list.map((certificate) => (
                                    <li key={certificate.title} style={{ "--i": Math.min(rest.indexOf(certificate), 14) } as CSSProperties}>
                                        <img src={iconFor(certificate.issuer)} width={160} height={160} alt="" loading="lazy" />
                                        <div>
                                            <p className="certificate-title">{certificate.title}</p>
                                            <p className="quiet">
                                                <Issuer certificate={certificate} />, <time dateTime={certificate.date}>{formatDate(certificate.date)}</time>
                                            </p>
                                        </div>
                                        <span className="certificate-actions">
                                            {certificate.pdf && (
                                                <a href={pdfHref(certificate.pdf)} target="_blank" rel="noreferrer noopener" title="PDF">
                                                    <FileText className="icon" aria-hidden="true" />
                                                    <span className="visually-hidden">{certificate.title}, PDF (opens in a new tab)</span>
                                                </a>
                                            )}
                                            {certificate.verifyUrl && (
                                                <a href={certificate.verifyUrl} target="_blank" rel="noreferrer noopener" title={`Verify on ${hostOf(certificate.verifyUrl)}`}>
                                                    <BadgeCheck className="icon" aria-hidden="true" />
                                                    <span className="visually-hidden">
                                                        Verify {certificate.title} on {hostOf(certificate.verifyUrl)} (opens in a new tab)
                                                    </span>
                                                </a>
                                            )}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
