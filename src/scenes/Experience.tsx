import { useCallback, useId, useRef, useState, type CSSProperties, type FC } from "react";
import { DetailsDialog, DetailsDialogClose } from "../components/DetailsDialog";
import { ExternalLink } from "../components/ExternalLink";
import { Tilt } from "../components/Tilt";
import { Timeline } from "../components/Timeline";
import { experience } from "../data/resume";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useScene } from "../hooks/useScene";
import { asset, clamp, settle } from "../lib";

const jobs = experience.flatMap((job) => job.roles.map((role) => ({ ...job, ...role })));
type Job = (typeof jobs)[number];

const SCREENS_PER_JOB = 0.45;
const LAST = jobs.length - 1;
const TRAVEL = LAST * SCREENS_PER_JOB;

const JobPicture: FC<{ job: Job }> = ({ job }) => (
    <div className="job-picture">
        <Tilt>
            <img src={asset(`images/experience/${job.image}`)} alt={job.imageAlt} width={1000} height={920} loading="lazy" />
        </Tilt>
    </div>
);

const JobHeading: FC<{ job: Job; titleId?: string }> = ({ job, titleId }) => (
    <>
        <h3 id={titleId}>{job.title}</h3>
        <p className="job-place">
            {job.employerHref ? (
                <ExternalLink href={job.employerHref} destination="LinkedIn company page">
                    {job.employer}
                </ExternalLink>
            ) : (
                <span>{job.employer}</span>
            )}
            <span>{job.place}</span>
            <span>{job.dates}</span>
        </p>
    </>
);

const JobBullets: FC<{ job: Job }> = ({ job }) => (
    <ul className="bullets">
        {job.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
        ))}
    </ul>
);

/** Wide screens: one pinned stage, the jobs take turns on it. */
const PinnedJobs: FC = () => {
    const ref = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLOListElement>(null);
    const [current, setCurrent] = useState(0);

    const onFrame = useCallback((pin: number) => {
        const position = settle(clamp(pin) * LAST);
        [...(listRef.current?.children ?? [])].forEach((job, index) => {
            const offset = clamp(index - position, -1, 1);
            (job as HTMLElement).style.setProperty("--offset", offset.toFixed(4));
            (job as HTMLElement).style.setProperty("--distance", Math.abs(offset).toFixed(4));
        });
        setCurrent(Math.round(position));
    }, []);
    useScene(ref, onFrame);

    const goTo = (index: number) => {
        const top = (ref.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
        window.scrollTo({ top: top + index * SCREENS_PER_JOB * window.innerHeight });
    };

    return (
        <div className="jobs-pinned" ref={ref} style={{ "--screens": TRAVEL + 1 } as CSSProperties}>
            <div className="stage">
                <h2 id="experience-heading">Experience</h2>
                <ol ref={listRef}>
                    {jobs.map((job, index) => (
                        <li
                            key={job.dates}
                            className={index === current ? "is-current" : undefined}
                            style={{ "--offset": Math.min(index, 1), "--distance": Math.min(index, 1) } as CSSProperties}
                            onFocus={(event) => {
                                if (event.target.matches(":focus-visible") && index !== current) goTo(index);
                            }}
                        >
                            <div className="job-copy">
                                <JobHeading job={job} />
                                <JobBullets job={job} />
                            </div>
                            <JobPicture job={job} />
                        </li>
                    ))}
                </ol>
                <Timeline entries={jobs} current={current} onSelect={goTo} />
            </div>
        </div>
    );
};

/** Phones, low windows and reduced motion: the jobs follow each other, details on request. */
const ListedJob: FC<{ job: Job }> = ({ job }) => {
    const ref = useRef<HTMLLIElement>(null);
    const titleId = useId();
    const [openedFrom, setOpenedFrom] = useState<HTMLElement | null>(null);
    useScene(ref);

    return (
        <li ref={ref}>
            <JobPicture job={job} />
            <div className="job-copy">
                <JobHeading job={job} />
                <p>
                    <button
                        type="button"
                        className="text-button job-more"
                        aria-haspopup="dialog"
                        onClick={(event) => setOpenedFrom(event.currentTarget)}
                    >
                        What I did there<span className="visually-hidden"> as {job.title}</span>
                    </button>
                </p>
            </div>
            {openedFrom && (
                <DetailsDialog from={openedFrom} labelledBy={titleId} onClosed={() => setOpenedFrom(null)}>
                    <JobHeading job={job} titleId={titleId} />
                    <JobBullets job={job} />
                    <p className="actions">
                        <DetailsDialogClose />
                    </p>
                </DetailsDialog>
            )}
        </li>
    );
};

export const Experience: FC = () => {
    const ref = useRef<HTMLElement>(null);
    useScene(ref);
    const listed = useMediaQuery("(max-width: 1023px), (max-height: 619px), (prefers-reduced-motion: reduce)");

    return (
        <section id="experience" className="experience" ref={ref} aria-labelledby="experience-heading">
            {listed ? (
                <div className="jobs-listed wrap">
                    <h2 id="experience-heading">Experience</h2>
                    <ol>
                        {jobs.map((job) => (
                            <ListedJob key={job.dates} job={job} />
                        ))}
                    </ol>
                </div>
            ) : (
                <PinnedJobs />
            )}
        </section>
    );
};
