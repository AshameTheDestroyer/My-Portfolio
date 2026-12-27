import type { CSSProperties, FC, Ref } from "react";
import { useLanguage } from "../i18n/language";
import { clamp } from "../lib";
import { Tooltip } from "./Tooltip";

type Entry = { label: string; title: string; dates: string; from: string };

type YearTimelineProps = {
    entries: Entry[];
    current: number;
    /** Which job is on screen, between whole numbers while one hands over to the next. */
    position: number;
    onSelect: (index: number) => void;
    /** Phones: a compact bar that sticks under the header. */
    compact?: boolean;
    ref?: Ref<HTMLElement>;
};

/** The year the reader has scrolled to, moving month by month from one job's start to the next. */
const yearAt = (entries: Entry[], position: number) => {
    const months = entries.map(({ from }) => Number(from.slice(0, 4)) * 12 + Number(from.slice(5, 7)) - 1);
    const index = Math.min(Math.floor(position), entries.length - 1);
    const next = Math.min(index + 1, entries.length - 1);
    const month = months[index] + (months[next] - months[index]) * (position - index);
    return Math.floor(Math.round(month) / 12);
};

/** The jobs as dots on one line, drawn like the certificates' years, with the year counting along as they go by. */
export const YearTimeline: FC<YearTimelineProps> = ({ entries, current, position, onSelect, compact, ref }) => {
    const { t } = useLanguage();
    const last = entries.length - 1;
    const entry = entries[current];

    return (
        <nav
            ref={ref}
            className={compact ? "year-timeline is-compact" : "year-timeline"}
            aria-label={t.jobsByDate}
            style={{ "--last": last, "--at": current / last } as CSSProperties}
        >
            <p className="year-timeline-year" aria-hidden="true">
                {yearAt(entries, position)}
            </p>
            <div className="year-timeline-track">
                <p className="year-timeline-now" aria-hidden="true">
                    <span>
                        <span>{entry.label}</span>
                        <span className="quiet">{entry.dates}</span>
                    </span>
                </p>
                <ol>
                    {entries.map((item, index) => (
                        <li
                            key={item.from}
                            className={index === current ? "is-current" : index === current + 1 ? "is-after-current" : undefined}
                            style={{ "--i": index / last, "--fill": clamp(position - index + 1) } as CSSProperties}
                        >
                            <Tooltip content={t.jobTip(item.title, item.dates)}>
                                <button type="button" aria-current={index === current ? "true" : undefined} onClick={() => onSelect(index)}>
                                    <span className="year-timeline-dot" />
                                    <span className="visually-hidden">{t.jobTip(item.title, item.dates)}</span>
                                </button>
                            </Tooltip>
                        </li>
                    ))}
                </ol>
            </div>
        </nav>
    );
};
