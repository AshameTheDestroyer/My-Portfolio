import { useEffect, useState, type FC } from "react";
import { ExternalLink } from "../components/ExternalLink";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { PersonaStage } from "../components/PersonaStage";
import {
    certificates,
    education,
    experience,
    languages,
    links,
    projects,
    skillGroups,
    summary,
} from "../data/resume";
import { useReducedMotion } from "../hooks/useReducedMotion";

const INITIAL_CERTIFICATES = 5;

export const Home: FC = () => {
    const reduced = useReducedMotion();
    const [showAllCertificates, setShowAllCertificates] = useState(false);

    useEffect(() => {
        const id = window.location.hash.replace("#", "");
        if (!id) return;
        requestAnimationFrame(() => {
            document.getElementById(id)?.scrollIntoView();
        });
    }, []);

    useEffect(() => {
        if (reduced) return;
        const headings = document.querySelectorAll<HTMLElement>("[data-arrive]");
        headings.forEach((heading) => heading.classList.add("will-arrive"));
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-arrived");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.15 }
        );
        headings.forEach((heading) => observer.observe(heading));
        return () => {
            observer.disconnect();
            headings.forEach((heading) =>
                heading.classList.remove("will-arrive", "is-arrived")
            );
        };
    }, [reduced]);

    const visibleCertificates = showAllCertificates
        ? certificates
        : certificates.slice(0, INITIAL_CERTIFICATES);

    return (
        <>
            <Header />
            <main id="main" tabIndex={-1}>
                <section id="home" className="section opening" aria-labelledby="home-heading">
                    <h1 id="home-heading">Hashem Wannous</h1>
                    <p className="role-line">
                        Software Engineer and Full-Stack Developer,{" "}
                        <ExternalLink href={links.maps} destination="Google Maps">
                            Damascus
                        </ExternalLink>
                    </p>
                    <p className="opening-actions">
                        <a href="#projects">View projects</a>
                        <a href={links.resume} download>
                            Resume
                        </a>
                        <ExternalLink href={links.github} destination="github.com/AshameTheDestroyer">
                            GitHub
                        </ExternalLink>
                        <ExternalLink
                            href={links.linkedin}
                            destination="linkedin.com/in/ashamethedestroyer"
                        >
                            LinkedIn
                        </ExternalLink>
                    </p>
                    <PersonaStage />
                </section>

                <section id="about" className="section" aria-labelledby="about-heading">
                    <h2 id="about-heading" data-arrive>
                        About
                    </h2>
                    <p>{summary}</p>
                    <h3>Languages</h3>
                    <ul>
                        {languages.map((language) => (
                            <li key={language}>{language}</li>
                        ))}
                    </ul>
                </section>

                <section
                    id="experience"
                    className="section"
                    aria-labelledby="experience-heading"
                >
                    <h2 id="experience-heading" data-arrive>
                        Experience
                    </h2>
                    <ol className="experience-list">
                        {experience.map((job) => (
                            <li key={job.employer} className="plate">
                                <h3>
                                    {job.employerHref ? (
                                        <ExternalLink
                                            href={job.employerHref}
                                            destination="LinkedIn company page"
                                        >
                                            {job.employer}
                                        </ExternalLink>
                                    ) : (
                                        job.employer
                                    )}
                                </h3>
                                <p className="meta">{job.place}</p>
                                {job.roles.map((role) => (
                                    <div key={role.title} className="role-block">
                                        <p className="role-title">{role.title}</p>
                                        <p className="meta dates">{role.dates}</p>
                                        <ul>
                                            {role.bullets.map((bullet) => (
                                                <li key={bullet}>{bullet}</li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </li>
                        ))}
                    </ol>
                </section>

                <section id="projects" className="section" aria-labelledby="projects-heading">
                    <h2 id="projects-heading" data-arrive>
                        Projects
                    </h2>
                    <div className="project-list">
                        {projects.map((project) => (
                            <article
                                key={project.name}
                                className={`plate project-plate${
                                    project.mathware ? " mathware-plate" : ""
                                }`}
                            >
                                {project.mathware ? (
                                    <h3 className="mathware-label">{project.name}</h3>
                                ) : (
                                    <h3>{project.name}</h3>
                                )}
                                {project.stack && <p className="meta stack">{project.stack}</p>}
                                <ul>
                                    {project.bullets.map((bullet) => (
                                        <li key={bullet}>{bullet}</li>
                                    ))}
                                </ul>
                                <p>
                                    <ExternalLink
                                        href={project.href}
                                        destination={project.destination}
                                    >
                                        {project.name}
                                    </ExternalLink>
                                </p>
                            </article>
                        ))}
                    </div>
                </section>

                <section id="skills" className="section" aria-labelledby="skills-heading">
                    <h2 id="skills-heading" data-arrive>
                        Skills
                    </h2>
                    <dl className="skill-list">
                        {skillGroups.map((group) => (
                            <div key={group.name} className="skill-row">
                                <dt>{group.name}</dt>
                                <dd className="stack">{group.items}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <section
                    id="education"
                    className="section"
                    aria-labelledby="education-heading"
                >
                    <h2 id="education-heading" data-arrive>
                        Education
                    </h2>
                    <ul className="education-list">
                        {education.map((item) => (
                            <li key={item.school} className="plate">
                                <h3>{item.degree}</h3>
                                <p>
                                    <ExternalLink
                                        href={item.schoolHref}
                                        destination={item.destination}
                                    >
                                        {item.school}
                                    </ExternalLink>
                                </p>
                                <p className="meta">{item.place}</p>
                                <p className="meta dates">{item.dates}</p>
                                {item.detail && <p>{item.detail}</p>}
                            </li>
                        ))}
                    </ul>
                </section>

                <section
                    id="certificates"
                    className="section"
                    aria-labelledby="certificates-heading"
                >
                    <h2 id="certificates-heading" data-arrive>
                        Certificates
                    </h2>
                    <ul className="certificate-list">
                        {visibleCertificates.map((certificate) => (
                            <li key={`${certificate.name}-${certificate.date}`}>
                                <span>{certificate.name}</span>
                                <span className="meta">{certificate.issuer}</span>
                                <span className="meta dates">{certificate.date}</span>
                            </li>
                        ))}
                    </ul>
                    {!showAllCertificates &&
                        certificates.length > INITIAL_CERTIFICATES && (
                            <button
                                type="button"
                                className="disclosure"
                                aria-expanded={showAllCertificates}
                                onClick={() => setShowAllCertificates(true)}
                            >
                                Show all certificates
                            </button>
                        )}
                </section>

                <section id="contact" className="section" aria-labelledby="contact-heading">
                    <h2 id="contact-heading" data-arrive>
                        Contact
                    </h2>
                    <ul className="contact-list">
                        <li>
                            <a href={links.email}>Email hashem.wannous@gmail.com</a>
                        </li>
                        <li>
                            <ExternalLink
                                href={links.github}
                                destination="github.com/AshameTheDestroyer"
                            >
                                GitHub
                            </ExternalLink>
                        </li>
                        <li>
                            <ExternalLink
                                href={links.linkedin}
                                destination="linkedin.com/in/ashamethedestroyer"
                            >
                                LinkedIn
                            </ExternalLink>
                        </li>
                        <li>
                            <ExternalLink href={links.whatsapp} destination="wa.me/963947233978">
                                WhatsApp
                            </ExternalLink>
                        </li>
                        <li>
                            <a href="tel:+963947233978">+963 947 233 978</a>
                        </li>
                        <li>
                            <ExternalLink href={links.maps} destination="Google Maps">
                                Damascus, Syria
                            </ExternalLink>
                        </li>
                        <li>
                            <a href={links.resume} download>
                                Download resume PDF
                            </a>
                        </li>
                    </ul>
                </section>
            </main>
            <Footer />
        </>
    );
};
