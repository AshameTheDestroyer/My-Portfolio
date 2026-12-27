import type { CSSProperties, FC } from "react";
import { useLanguage } from "../i18n/language";
import { Tooltip } from "./Tooltip";

type Entry = { label: string; title: string; dates: string; from: string; to?: string };

type TimelineProps = {
    entries: Entry[];
    current: number;
    onSelect: (index: number) => void;
};

/** Months since year 0, so that dates can be subtracted. */
const month = (value: string) => {
    const [year, number] = value.split("-").map(Number);
    return year * 12 + number - 1;
};

/** Every job drawn to its real length. Jobs that overlap go on separate rows. */
export const Timeline: FC<TimelineProps> = ({ entries, current, onSelect }) => {
    const { t } = useLanguage();
    const now = new Date();
    const today = now.getFullYear() * 12 + now.getMonth() + 1;
    const spans = entries.map(({ from, to }) => ({ start: month(from), end: to ? month(to) + 1 : today }));
    const first = Math.min(...spans.map((span) => span.start));
    const length = Math.max(...spans.map((span) => span.end)) - first;
    const percent = (months: number) => `${(months / length) * 100}%`;

    // A job drops to the second row when it runs into a neighbour that is not on it already.
    const rows = spans.map(() => 1);
    spans.forEach((span, index) => {
        const hits = (other: number) => spans[other].start < span.end && spans[other].end > span.start;
        const neighbours = spans.map((_, other) => other).filter((other) => other !== index && hits(other));
        if (neighbours.length > 1) rows[index] = 2;
    });

    const years: number[] = [];
    for (let year = Math.ceil(first / 12); year * 12 < first + length; year++) years.push(year);

    return (
        <nav className="timeline" aria-label={t.jobsByDate}>
            <ul>
                {entries.map((entry, index) => (
                    <li
                        key={entry.from}
                        style={
                            {
                                insetInlineStart: percent(spans[index].start - first),
                                width: percent(spans[index].end - spans[index].start),
                                "--row": rows[index],
                            } as CSSProperties
                        }
                    >
                        <Tooltip content={t.jobTip(entry.title, entry.dates)}>
                            <button type="button" aria-current={index === current ? "true" : undefined} onClick={() => onSelect(index)}>
                                {entry.label}
                            </button>
                        </Tooltip>
                    </li>
                ))}
            </ul>
            <div className="years" aria-hidden="true">
                {years.map((year) => (
                    <span key={year} style={{ insetInlineStart: percent(year * 12 - first) }}>
                        {year}
                    </span>
                ))}
            </div>
        </nav>
    );
};
