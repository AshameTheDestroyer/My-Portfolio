import { useState, type FC } from "react";
import { Header } from "../components/Header";
import { Illustration, Mark } from "../components/Illustrations";
import { Stage } from "../components/Stage";
import {
    ALL_CERTIFICATES,
    EXPERIENCE,
    FEATURED_CERTIFICATES,
    FEATURED_PROJECTS,
    LINKS,
    MORE_PROJECTS,
    SKILL_GROUPS,
} from "../data/content";

const ProjectArt: FC<{
    image: string | null;
    imageAlt: string;
    caption: string;
    illustration: "ministry" | "bunat" | "mathware" | "skillsight" | "clinic" | "chess" | "solitaire" | "sudoku";
    title: string;
}> = ({ image, imageAlt, caption, illustration, title }) => (
    <figure className="project-art">
        {image ? (
            <img src={image} alt={imageAlt} width={1440} height={900} />
        ) : (
            <Illustration name={illustration} title={title} />
        )}
        <figcaption className="caption">{caption}</figcaption>
    </figure>
);

export const Home: FC = () => {
    const [showAllCerts, setShowAllCerts] = useState(false);

    return (
        <>
            <a className="skip-link" href="#main">
                Skip to content
            </a>
            <Header />
            <main id="main">
                <section id="home" className="wrap hero">
                    <div className="hero-copy">
                        <div className="hero-intro">
                            <p className="kicker">
                                <a href={LINKS.location}>Damascus, Syria</a>
                            </p>
                            <h1>Hashem Wannous</h1>
                            <p className="role">Software Engineer and Full-Stack Developer</p>
                        </div>
                        <div className="hero-rest">
                            <p className="lede">
                                Full-stack development with the MERN stack, 3+ years building scalable,
                                responsive web applications with React.js, Next.js, Node.js, Express.js,
                                and MongoDB, and proficiency in TypeScript and Material-UI. Currently
                                Software Engineer Team Lead at the{" "}
                                <a href={LINKS.ministryLinkedin}>Syrian Ministry of Administrative Development</a>
                                , Jun 2026 to Present.
                            </p>
                            <div className="hero-actions">
                                <a className="btn btn-primary" href="#projects">
                                    Projects
                                </a>
                                <a className="btn btn-ghost" href="#experience">
                                    Experience
                                </a>
                                <a className="btn btn-ghost" href="#contact">
                                    Contact
                                </a>
                                <a className="btn btn-ghost" href={LINKS.github}>
                                    GitHub
                                </a>
                                <a className="btn btn-ghost" href={LINKS.linkedin}>
                                    LinkedIn
                                </a>
                            </div>
                            <div className="hero-rule" aria-hidden="true">
                                <span className="plinth" />
                            </div>
                        </div>
                    </div>
                    <Stage />
                </section>

                <section id="about" className="section">
                    <div className="wrap about-grid reveal">
                        <div>
                            <h2>About</h2>
                            <p>
                                I am a software engineer in Damascus specializing in full-stack
                                development. I work as Software Engineer Team Lead at the Syrian
                                Ministry of Administrative Development, after serving there as a
                                Software Engineer from Dec 2025 to May 2026.
                            </p>
                            <p>
                                The aim on my resume is continuous learning, and a commitment to
                                carving a name in tech.
                            </p>
                            <ul className="language-pills">
                                <li>Arabic, native</li>
                                <li>English, C2</li>
                                <li>German, B1</li>
                            </ul>
                            <p className="path-note">
                                <Mark name="path" />
                                <span>
                                    Mathware was my Damascus University graduation project.{" "}
                                    <a href="#mathware">See Mathware in Projects</a>, or open the{" "}
                                    <a href={LINKS.mathware}>repository</a>.
                                </span>
                            </p>
                        </div>
                        <img
                            className="about-still"
                            src="/artifacts/figurine-still.png"
                            alt="Still render of the clay figurine of Hashem Wannous."
                            width={1000}
                            height={1300}
                        />
                    </div>
                </section>

                <section id="experience" className="section">
                    <div className="wrap reveal">
                        <h2>Experience</h2>
                        <ol className="timeline">
                            {EXPERIENCE.map((job) => (
                                <li className="timeline-item" key={`${job.employer}-${job.title}`}>
                                    <span className="timeline-node" aria-hidden="true" />
                                    <article className="experience-item">
                                        <p className="date-chip">{job.dates}</p>
                                        <h3>{job.title}</h3>
                                        <p>
                                            {job.href ? <a href={job.href}>{job.employer}</a> : job.employer}
                                            {" · "}
                                            {job.place} · {job.mode}
                                        </p>
                                        <div className="job-mark">
                                            <Mark name={job.title.includes("Freelance") ? "browser" : job.employer.includes("Subul") ? "nodes" : job.employer.includes("Unifi") ? "cards" : "building"} />
                                        </div>
                                        <ul>
                                            {job.bullets.map((bullet) => (
                                                <li key={bullet}>{bullet}</li>
                                            ))}
                                        </ul>
                                    </article>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section id="projects" className="section">
                    <div className="wrap reveal">
                        <h2>Projects</h2>
                        <div className="project-list">
                            {FEATURED_PROJECTS.map((project) => (
                                <article
                                    className={`project-plate${project.id === "mathware" ? " mathware" : ""}`}
                                    id={project.id === "mathware" ? "mathware" : undefined}
                                    key={project.id}
                                >
                                    <ProjectArt
                                        image={project.image}
                                        imageAlt={project.imageAlt}
                                        caption={project.caption}
                                        illustration={project.illustration}
                                        title={project.title}
                                    />
                                    <div className="project-copy">
                                        <p className="kicker">{project.kicker}</p>
                                        <h3>{project.title}</h3>
                                        <p>{project.summary}</p>
                                        <p className="stack">{project.stack}</p>
                                        <p>
                                            <a href={project.href} target="_blank" rel="noreferrer">
                                                {project.linkLabel}
                                                <span className="caption"> (opens in a new tab)</span>
                                            </a>
                                        </p>
                                        {"demoHref" in project && project.demoHref ? (
                                            <p>
                                                <a href={project.demoHref} target="_blank" rel="noreferrer">
                                                    {project.demoLabel}
                                                    <span className="caption"> (opens in a new tab)</span>
                                                </a>
                                            </p>
                                        ) : null}
                                    </div>
                                </article>
                            ))}
                        </div>
                        <h3 className="more-heading">More work</h3>
                        <div className="more-grid">
                            {MORE_PROJECTS.map((project) => (
                                <article className="more-card" key={project.title}>
                                    <ProjectArt
                                        image={project.image}
                                        imageAlt={project.imageAlt}
                                        caption={project.caption}
                                        illustration={project.illustration}
                                        title={project.title}
                                    />
                                    <h3>{project.title}</h3>
                                    <p>{project.summary}</p>
                                    <p className="stack">{project.stack}</p>
                                    <a href={project.href} target="_blank" rel="noreferrer">
                                        {project.title} repository (opens in a new tab)
                                    </a>
                                    {"demoHref" in project && project.demoHref ? (
                                        <a href={project.demoHref} target="_blank" rel="noreferrer">
                                            {project.demoLabel} (opens in a new tab)
                                        </a>
                                    ) : null}
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="skills" className="section">
                    <div className="wrap reveal">
                        <h2>Skills</h2>
                        <div className="skill-grid">
                            {SKILL_GROUPS.map((group, index) => (
                                <div className={`skill-group${index === 0 ? " skill-core" : ""}`} key={group.label}>
                                    <p className="kicker">
                                        <Mark name="skill" />
                                        {group.label}
                                    </p>
                                    <ul className="skill-list">
                                        {group.items.map((item) => (
                                            <li key={item}>{item}</li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="education" className="section">
                    <div className="wrap reveal">
                        <h2>Education</h2>
                        <div className="edu-list">
                            <article className="edu-row">
                                <p className="year-mark">2021–2025</p>
                                <Mark name="book" />
                                <h3>Bachelor of Applied Science in Computer Science</h3>
                                <p>
                                    <a href={LINKS.damascusUniversity}>Damascus University</a>
                                </p>
                                <p className="meta">Sep 2021 – Sep 2025 · Damascus, Syria</p>
                                <p>Grade 86.47% (3.45 GPA)</p>
                            </article>
                            <article className="edu-row">
                                <p className="year-mark">2022–Present</p>
                                <Mark name="book" />
                                <h3>Bachelor of Engineering in Information Technology Engineering</h3>
                                <p>
                                    <a href={LINKS.svu}>Syrian Virtual University</a>
                                </p>
                                <p className="meta">Apr 2022 – Present · Damascus, Syria</p>
                            </article>
                        </div>
                    </div>
                </section>

                <section id="certificates" className="section">
                    <div className="wrap reveal">
                        <h2>Certificates</h2>
                        <div className="cert-featured">
                            {FEATURED_CERTIFICATES.map((item) => (
                                <article className="cert-feature" key={item.title}>
                                    <span className="seal" aria-hidden="true" />
                                    <p className="meta">{item.date}</p>
                                    <h3>{item.title}</h3>
                                    <p>{item.issuer}</p>
                                </article>
                            ))}
                        </div>
                        <button
                            type="button"
                            className="cert-toggle"
                            aria-expanded={showAllCerts}
                            onClick={() => setShowAllCerts((value) => !value)}
                        >
                            {showAllCerts ? "Hide certificates" : "Show all certificates"}
                        </button>
                        {showAllCerts && (
                            <ul className="cert-list">
                                {ALL_CERTIFICATES.map((item) => (
                                    <li className="cert-row" key={item.title}>
                                        <span className="seal seal-small" aria-hidden="true" />
                                        <span>
                                            <strong>{item.title}</strong>
                                            <span className="meta">
                                                {item.issuer} · {item.date}
                                            </span>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </section>

                <section id="contact" className="section">
                    <div className="wrap contact-grid reveal">
                        <div className="contact-block">
                            <h2>Contact</h2>
                            <ul className="contact-rows">
                                <li>
                                    <a href={LINKS.location}>Damascus, Syria</a>
                                </li>
                                <li>
                                    Email: <a href={LINKS.email}>hashem.wannous@gmail.com</a>
                                </li>
                                <li>
                                    WhatsApp: <a href={LINKS.whatsapp}>+963 947 233 978</a>
                                </li>
                                <li>
                                    <a href={LINKS.github}>GitHub</a>
                                </li>
                                <li>
                                    <a href={LINKS.linkedin}>LinkedIn</a>
                                </li>
                            </ul>
                            <div className="contact-actions" id="resume">
                                <Mark name="doc" />
                                <a className="btn btn-primary" href={LINKS.resume} download>
                                    Download resume PDF
                                </a>
                            </div>
                        </div>
                        <img
                            className="about-still"
                            src="/artifacts/figurine-still.png"
                            alt="Still render of the clay figurine of Hashem Wannous."
                            width={1000}
                            height={1300}
                        />
                    </div>
                </section>
            </main>
            <footer className="site-footer">
                <div className="footer-inner">
                    <span className="mark" aria-hidden="true">
                        HW
                    </span>
                    <span>Hashem Wannous</span>
                    <a href={LINKS.location}>Damascus, Syria</a>
                    <a href={LINKS.email}>hashem.wannous@gmail.com</a>
                    <a href={LINKS.github}>GitHub</a>
                    <a href={LINKS.linkedin}>LinkedIn</a>
                </div>
            </footer>
        </>
    );
};
