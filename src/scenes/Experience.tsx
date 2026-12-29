import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type FC, type RefObject } from "react";
import { DetailsDialog, DetailsDialogClose } from "../components/DetailsDialog";
import { ExternalLink } from "../components/ExternalLink";
import { Tilt } from "../components/Tilt";
import { YearTimeline } from "../components/YearTimeline";
import { experience, links } from "../data/resume";
import type { Content } from "../i18n/content";
import { useLanguage } from "../i18n/language";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useScene } from "../hooks/useScene";
import { asset, clamp, settle } from "../lib";

const jobsOf = (content: Content) => content.experience.flatMap((job) => job.roles.map((role) => ({ ...job, ...role })));
type Job = ReturnType<typeof jobsOf>[number];

const SCREENS_PER_JOB = 0.45;
const LAST = experience.reduce((sum, job) => sum + job.roles.length, 0) - 1;
const TRAVEL = LAST * SCREENS_PER_JOB;

const LISTED = "(max-width: 1023px), (max-height: 619px), (prefers-reduced-motion: reduce)";
const PHONE = "(max-width: 599px)";

/** AI faces right. The other scenes face left. */
const FACES_RIGHT = new Set(["ai.webp"]);

/**
 * Mirror a scene when it faces away from the text beside it.
 * A phone stacks the picture above the text, so it keeps the desktop choice for that language.
 */
const facingImage = (image: string, lang: string, index: number, listed: boolean, phone: boolean) => {
    const rtl = lang === "ar";
    let pictureOnLeft = rtl;
    if (listed && !phone) {
        const even = index % 2 === 1;
        pictureOnLeft = rtl ? even : !even;
    }
    const facesRight = FACES_RIGHT.has(image);
    const mirror = facesRight ? !pictureOnLeft : pictureOnLeft;
    return mirror ? image.replace(/\.webp$/, "-mirror.webp") : image;
};

const JobPicture: FC<{ job: Job; index: number }> = ({ job, index }) => {
    const { lang } = useLanguage();
    const listed = useMediaQuery(LISTED);
    const phone = useMediaQuery(PHONE);
    const image = facingImage(job.image, lang, index, listed, phone);
    return (
        <div className="job-picture">
            <Tilt>
                <img src={asset(`images/experience/${image}`)} alt={job.imageAlt} width={1000} height={920} loading="lazy" />
            </Tilt>
        </div>
    );
};

const JobHeading: FC<{ job: Job; titleId?: string }> = ({ job, titleId }) => {
    const { t } = useLanguage();
    return (
        <>
            <h3 id={titleId}>{job.title}</h3>
            <p className="job-place">
                {job.employerHref ? (
                    <ExternalLink
                        href={job.employerHref}
                        destination={job.employerHref === links.ministryLinkedin ? t.linkedinMinistry : t.linkedinCompany}
                    >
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
};

const JobBullets: FC<{ job: Job }> = ({ job }) => (
    <ul className="bullets">
        {job.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
        ))}
    </ul>
);

/** Wide screens: one pinned stage, the jobs take turns on it. */
const PinnedJobs: FC = () => {
    const { lang, t, content } = useLanguage();
    const jobs = jobsOf(content);
    const ref = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLOListElement>(null);
    const [current, setCurrent] = useState(0);
    const [position, setPosition] = useState(0);

    /* A job with more text than the stage has room for is zoomed out until it clears the heading and the timeline */
    useLayoutEffect(() => {
        const list = listRef.current;
        if (list == null) return;
        const fit = () => {
            for (const job of list.children) {
                const copy = job.querySelector<HTMLElement>(".job-copy");
                if (copy == null) continue;
                copy.style.removeProperty("--fit");
                const room = job.clientHeight;
                if (copy.offsetHeight > room) copy.style.setProperty("--fit", (room / copy.offsetHeight).toFixed(3));
            }
        };
        fit();
        const observer = new ResizeObserver(fit);
        observer.observe(list);
        void document.fonts.ready.then(fit);
        return () => observer.disconnect();
    }, [lang]);

    const onFrame = useCallback((pin: number) => {
        const position = settle(clamp(pin) * LAST);
        [...(listRef.current?.children ?? [])].forEach((job, index) => {
            const offset = clamp(index - position, -1, 1);
            (job as HTMLElement).style.setProperty("--offset", offset.toFixed(4));
            (job as HTMLElement).style.setProperty("--distance", Math.abs(offset).toFixed(4));
        });
        setCurrent(Math.round(position));
        setPosition(Math.round(position * 200) / 200);
    }, []);
    useScene(ref, onFrame);

    const goTo = (index: number) => {
        const top = (ref.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
        window.scrollTo({ top: top + index * SCREENS_PER_JOB * window.innerHeight });
    };

    return (
        <div className="jobs-pinned" ref={ref} style={{ "--screens": TRAVEL + 1 } as CSSProperties}>
            <div className="stage">
                <h2 id="experience-heading">{t.nav.experience}</h2>
                <ol ref={listRef}>
                    {jobs.map((job, index) => (
                        <li
                            key={job.image}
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
                            <JobPicture job={job} index={index} />
                        </li>
                    ))}
                </ol>
                <YearTimeline entries={jobs} current={current} position={position} onSelect={goTo} />
            </div>
        </div>
    );
};

/** Phones, low windows and reduced motion: the jobs follow each other, details on request. */
const ListedJob: FC<{ job: Job; index: number }> = ({ job, index }) => {
    const { t } = useLanguage();
    const ref = useRef<HTMLLIElement>(null);
    const titleId = useId();
    const [openedFrom, setOpenedFrom] = useState<HTMLElement | null>(null);
    useScene(ref);

    return (
        <li ref={ref}>
            <JobPicture job={job} index={index} />
            <div className="job-copy">
                <JobHeading job={job} />
                <p>
                    <button
                        type="button"
                        className="text-button job-more"
                        aria-haspopup="dialog"
                        onClick={(event) => setOpenedFrom(event.currentTarget)}
                    >
                        {t.whatIDid}
                        <span className="visually-hidden">{t.asTitle(job.title)}</span>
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

/**
 * Phones: the job nearest the top third of the screen is current; the bar follows the scroll between jobs.
 * The bar paints the section's own background lined up with the section, so it cannot be told apart from it.
 */
const ListedTimeline: FC<{ jobs: Job[]; listRef: RefObject<HTMLOListElement | null> }> = ({ jobs, listRef }) => {
    const [position, setPosition] = useState(0);
    const barRef = useRef<HTMLElement>(null);

    useEffect(() => {
        let frame = 0;
        const measure = () => {
            frame = 0;
            const items = [...(listRef.current?.children ?? [])] as HTMLElement[];
            const line = window.innerHeight / 3;
            const tops = items.map((item) => item.getBoundingClientRect().top);
            let index = 0;
            while (index < tops.length - 1 && tops[index + 1] <= line) index++;
            const next = Math.min(index + 1, tops.length - 1);
            const part = next === index ? 0 : clamp((line - tops[index]) / (tops[next] - tops[index]));
            setPosition(Math.round((index + part) * 200) / 200);

            const bar = barRef.current;
            const section = bar?.closest("section")?.getBoundingClientRect();
            if (bar == null || section == null) return;
            const box = bar.getBoundingClientRect();
            bar.style.setProperty("--section-x", `${box.left - section.left}px`);
            bar.style.setProperty("--section-y", `${box.top - section.top}px`);
            bar.style.setProperty("--section-w", `${section.width}px`);
            bar.style.setProperty("--section-h", `${section.height}px`);
        };
        const schedule = () => {
            if (frame === 0) frame = requestAnimationFrame(measure);
        };
        measure();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
        };
    }, [listRef]);

    const goTo = (index: number) => listRef.current?.children[index]?.scrollIntoView({ block: "start" });

    return <YearTimeline entries={jobs} current={Math.round(position)} position={position} onSelect={goTo} compact ref={barRef} />;
};

export const Experience: FC = () => {
    const ref = useRef<HTMLElement>(null);
    useScene(ref);
    const { t, content } = useLanguage();
    const listRef = useRef<HTMLOListElement>(null);
    const listed = useMediaQuery(LISTED);

    return (
        <section id="experience" className="experience" ref={ref} aria-labelledby="experience-heading">
            {listed ? (
                <div className="jobs-listed wrap">
                    <h2 id="experience-heading">{t.nav.experience}</h2>
                    <ListedTimeline jobs={jobsOf(content)} listRef={listRef} />
                    <ol ref={listRef}>
                        {jobsOf(content).map((job, index) => (
                            <ListedJob key={job.image} job={job} index={index} />
                        ))}
                    </ol>
                </div>
            ) : (
                <PinnedJobs />
            )}
        </section>
    );
};
