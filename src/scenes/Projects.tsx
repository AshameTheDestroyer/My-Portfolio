import { NotebookPen } from "lucide-react";
import { useCallback, useRef, useState, type CSSProperties, type FC } from "react";
import { DetailsDialog, DetailsDialogClose } from "../components/DetailsDialog";
import { ExternalLink } from "../components/ExternalLink";
import { Tilt } from "../components/Tilt";
import { projects as projectData } from "../data/resume";
import type { Project } from "../i18n/content";
import { useLanguage } from "../i18n/language";
import { useScene } from "../hooks/useScene";
import { asset, clamp, latinLang, settle } from "../lib";

/** Screens of scrolling each project takes, and the extra screen the sand sheet needs to cover the stage. */
const SCREENS_PER_PROJECT = 0.45;
const LAST = projectData.length - 1;
const TRAVEL = LAST * SCREENS_PER_PROJECT;
const TOTAL = TRAVEL + 1.1;

/**
 * Each picture also comes 800 pixels wide (bunat-800.webp beside bunat.webp). Pictures fill about half a wide screen
 * and the whole width of a tall one (see .picture in global.css), so ordinary screens no longer fetch the large one.
 */
const pictureSources = (image: string) => {
    const path = asset(`images/projects/${image}`);
    return {
        src: path,
        srcSet: `${path.replace(/\.webp$/, "-800.webp")} 800w, ${path} 1280w`,
        sizes: "(max-aspect-ratio: 6/5) 100vw, 50vw",
    };
};

/** Original pictures stay keyed by the drawing name. Each locale loads its own direction. */
const PROJECT_FILES: Record<string, number> = {
    "ministry.webp": 1,
    "bunat.webp": 2,
    "mathware.webp": 3,
    "skill-sight.webp": 4,
    "wellness.webp": 5,
    "solitaire.webp": 6,
    "chess.webp": 7,
    "sudoku.webp": 8,
};

/** LTR locales use the mirrored scene. Arabic uses the original orientation so the scene faces the text. */
const facingImage = (image: string, lang: string) => {
    const n = PROJECT_FILES[image];
    const direction = lang === "ar" ? "rtl" : "ltr";
    return `project-${n}-${direction}.webp`;
};

/** "Visit site" always leads in the primary style; the code link follows in outline. */
const ProjectLinks: FC<{ project: Project }> = ({ project }) => {
    const { t } = useLanguage();
    const isCode = project.href.includes("github.com");
    const site = isCode
        ? project.site && { href: project.site, destination: project.siteDestination ?? project.site }
        : { href: project.href, destination: project.destination };
    return (
        <>
            {site && (
                <ExternalLink className="button" href={site.href} destination={site.destination}>
                    {t.visitSite}
                </ExternalLink>
            )}
            {isCode && (
                <ExternalLink
                    className={`button${site ? " button-outline" : ""}`}
                    href={project.href}
                    destination={project.destination}
                >
                    {t.viewCode}
                </ExternalLink>
            )}
        </>
    );
};

export const Projects: FC = () => {
    const ref = useRef<HTMLElement>(null);
    const trackRef = useRef<HTMLOListElement>(null);
    const [current, setCurrent] = useState(0);
    const [open, setOpen] = useState<{ index: number; from: HTMLElement } | null>(null);
    const { lang, t, content } = useLanguage();
    const { projects } = content;
    const opened = open && projects[open.index];

    const onFrame = useCallback((pin: number) => {
        const track = trackRef.current;
        if (track == null) return;
        const position = settle(clamp((pin * TOTAL) / TRAVEL) * LAST);
        track.style.setProperty("--position", position.toFixed(4));
        [...track.children].forEach((panel, index) => {
            const offset = clamp(index - position, -1.5, 1.5);
            (panel as HTMLElement).style.setProperty("--offset", offset.toFixed(4));
            (panel as HTMLElement).style.setProperty("--distance", Math.abs(offset).toFixed(4));
        });
        setCurrent(Math.round(position));
    }, []);
    const reduced = useScene(ref, onFrame);

    const goTo = (index: number) => {
        const section = ref.current;
        if (section == null || reduced) return;
        const top = section.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + index * SCREENS_PER_PROJECT * window.innerHeight });
    };

    return (
        <section
            id="projects"
            className={`projects${reduced ? " is-still" : ""}`}
            ref={ref}
            style={{ "--screens": TOTAL + 1 } as CSSProperties}
            aria-labelledby="projects-heading"
        >
            <div className="stage">
                <h2 id="projects-heading">{t.nav.projects}</h2>
                <ol className="track" ref={trackRef}>
                    {projects.map((project, index) => (
                        <li
                            key={project.image}
                            className="panel"
                            style={{ "--offset": index, "--distance": index } as CSSProperties}
                            onFocus={(event) => {
                                // Only the keyboard needs help reaching a project that is off screen.
                                if (event.target.matches(":focus-visible") && index !== current) goTo(index);
                            }}
                        >
                            <div className="picture">
                                <Tilt>
                                    <img {...pictureSources(facingImage(project.image, lang))} alt={project.imageAlt} width={1280} height={768} />
                                </Tilt>
                                <img className="reflection" {...pictureSources(facingImage(project.image, lang))} alt="" aria-hidden="true" />
                            </div>
                            <div className="panel-copy">
                                <h3 className={project.title.length > 14 ? "is-long" : undefined} lang={latinLang(project.title, lang)}>
                                    {project.title}
                                </h3>
                                <p>{project.short}</p>
                                {project.stack && (
                                    <p className="quiet">
                                        <bdi>{project.stack}</bdi>
                                    </p>
                                )}
                                <p className="actions">
                                    <ProjectLinks project={project} />
                                    <button
                                        type="button"
                                        className="text-button"
                                        aria-haspopup="dialog"
                                        onClick={(event) => setOpen({ index, from: event.currentTarget })}
                                    >
                                        {t.details}
                                        <span className="visually-hidden">{t.detailsOf(project.title)}</span>
                                    </button>
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>
                {!reduced && (
                    <div className="project-index">
                        <ul>
                            {projects.map((project, index) => (
                                <li key={project.image}>
                                    <button type="button" aria-current={index === current ? "true" : undefined} onClick={() => goTo(index)}>
                                        {project.indexLabel}
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <p aria-hidden="true">
                            {t.position(current + 1, projects.length)}
                        </p>
                    </div>
                )}
            </div>

            {open && opened && (
                <DetailsDialog from={open.from} labelledBy="project-dialog-title" onClosed={() => setOpen(null)}>
                    <h3 id="project-dialog-title" lang={latinLang(opened.name, lang)}>
                        {opened.name}
                    </h3>
                    {opened.stack && (
                        <p className="quiet">
                            <bdi>{opened.stack}</bdi>
                        </p>
                    )}
                    <ul className="bullets">
                        {opened.bullets.map((bullet) => (
                            <li key={bullet}>{bullet}</li>
                        ))}
                    </ul>
                    {opened.note && (
                        <aside className="project-note" aria-labelledby="project-note-label">
                            <p id="project-note-label" className="project-note-label">
                                <NotebookPen className="icon" aria-hidden="true" />
                                {t.notes}
                            </p>
                            <p>{opened.note}</p>
                        </aside>
                    )}
                    <p className="actions">
                        <ProjectLinks project={opened} />
                        <DetailsDialogClose />
                    </p>
                </DetailsDialog>
            )}
        </section>
    );
};
