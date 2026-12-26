import { NotebookPen } from "lucide-react";
import { useCallback, useRef, useState, type CSSProperties, type FC } from "react";
import { DetailsDialog, DetailsDialogClose } from "../components/DetailsDialog";
import { ExternalLink } from "../components/ExternalLink";
import { Tilt } from "../components/Tilt";
import { projects, type ProjectItem } from "../data/resume";
import { useScene } from "../hooks/useScene";
import { asset, clamp, settle } from "../lib";

/** Screens of scrolling each project takes, and the extra screen the sand sheet needs to cover the stage. */
const SCREENS_PER_PROJECT = 0.45;
const LAST = projects.length - 1;
const TRAVEL = LAST * SCREENS_PER_PROJECT;
const TOTAL = TRAVEL + 1.1;

/** "Visit site" always leads in the primary style; the code link follows in outline. */
const ProjectLinks: FC<{ project: ProjectItem }> = ({ project }) => {
    const isCode = project.href.includes("github.com");
    const site = isCode
        ? project.site && { href: project.site, destination: project.siteDestination ?? project.site }
        : { href: project.href, destination: project.destination };
    return (
        <>
            {site && (
                <ExternalLink className="button" href={site.href} destination={site.destination}>
                    Visit site
                </ExternalLink>
            )}
            {isCode && (
                <ExternalLink
                    className={`button${site ? " button-outline" : ""}`}
                    href={project.href}
                    destination={project.destination}
                >
                    View code
                </ExternalLink>
            )}
        </>
    );
};

export const Projects: FC = () => {
    const ref = useRef<HTMLElement>(null);
    const trackRef = useRef<HTMLOListElement>(null);
    const [current, setCurrent] = useState(0);
    const [open, setOpen] = useState<{ project: ProjectItem; from: HTMLElement } | null>(null);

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
                <h2 id="projects-heading">Projects</h2>
                <ol className="track" ref={trackRef}>
                    {projects.map((project, index) => (
                        <li
                            key={project.name}
                            className="panel"
                            style={{ "--offset": index, "--distance": index } as CSSProperties}
                            onFocus={(event) => {
                                // Only the keyboard needs help reaching a project that is off screen.
                                if (event.target.matches(":focus-visible") && index !== current) goTo(index);
                            }}
                        >
                            <div className="picture">
                                <Tilt>
                                    <img src={asset(`images/projects/${project.image}`)} alt={project.imageAlt} width={1280} height={768} />
                                </Tilt>
                                <img className="reflection" src={asset(`images/projects/${project.image}`)} alt="" aria-hidden="true" />
                            </div>
                            <div className="panel-copy">
                                <h3 className={project.title.length > 14 ? "is-long" : undefined}>{project.title}</h3>
                                <p>{project.short}</p>
                                {project.stack && <p className="quiet">{project.stack}</p>}
                                <p className="actions">
                                    <ProjectLinks project={project} />
                                    <button
                                        type="button"
                                        className="text-button"
                                        aria-haspopup="dialog"
                                        onClick={(event) => setOpen({ project, from: event.currentTarget })}
                                    >
                                        Details<span className="visually-hidden"> of {project.title}</span>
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
                                <li key={project.name}>
                                    <button type="button" aria-current={index === current ? "true" : undefined} onClick={() => goTo(index)}>
                                        {project.title.startsWith("Ministry") ? "Ministry" : project.title}
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <p aria-hidden="true">
                            {current + 1} of {projects.length}
                        </p>
                    </div>
                )}
            </div>

            {open && (
                <DetailsDialog from={open.from} labelledBy="project-dialog-title" onClosed={() => setOpen(null)}>
                    <h3 id="project-dialog-title">{open.project.name}</h3>
                    {open.project.stack && <p className="quiet">{open.project.stack}</p>}
                    <ul className="bullets">
                        {open.project.bullets.map((bullet) => (
                            <li key={bullet}>{bullet}</li>
                        ))}
                    </ul>
                    {open.project.note && (
                        <aside className="project-note" aria-labelledby="project-note-label">
                            <p id="project-note-label" className="project-note-label">
                                <NotebookPen className="icon" aria-hidden="true" />
                                Notes
                            </p>
                            <p>{open.project.note}</p>
                        </aside>
                    )}
                    <p className="actions">
                        <ProjectLinks project={open.project} />
                        <DetailsDialogClose />
                    </p>
                </DetailsDialog>
            )}
        </section>
    );
};
