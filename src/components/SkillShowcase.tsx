import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type FC, type KeyboardEvent } from "react";
import { skillGroups as skillData } from "../data/resume";
import { withSoftHyphens } from "../data/skillBreaks";
import type { Content } from "../i18n/content";
import { useLanguage } from "../i18n/language";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { asset } from "../lib";
import { preloadImage } from "../pageLoader";
import { Tooltip } from "./Tooltip";

/** How long each group stays before the next one comes in. */
const DWELL_MS = 5200;
/** The outgoing icons drift out one after another; this is how long the last one takes. */
const LEAVE_MS = 420;
const LEAVE_STAGGER_MS = 22;
const COLUMNS = { wide: 5, narrow: 4 };
const MOST_SKILLS = Math.max(...skillData.map((group) => group.items.length));
const GROUPS = skillData.length;

/** "C#" → "c-sharp", "React.js" → "react-js": the file name in public/images/skills. */
const skillIcon = (skill: string) =>
    asset(
        `images/skills/${skill
            .replace(/#/g, "-sharp")
            .replace(/\+/g, "-plus")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")}.webp`,
    );

const Icons: FC<{ group: Content["skillGroups"][number]; leaving?: boolean }> = ({ group, leaving }) => (
    <ul className={leaving ? "showcase-icons is-leaving" : "showcase-icons"} aria-hidden={leaving || undefined}>
        {group.items.map(({ skill, label }, index) => (
            <li key={skill} style={{ "--i": index } as CSSProperties}>
                <img src={skillIcon(skill)} width={192} height={192} alt="" />
                <bdi>{withSoftHyphens(label)}</bdi>
            </li>
        ))}
    </ul>
);

export const SkillShowcase: FC = () => {
    const ref = useRef<HTMLDivElement>(null);
    const tabs = useRef<(HTMLButtonElement | null)[]>([]);
    const [active, setActive] = useState(0);
    const [leaving, setLeaving] = useState<number | null>(null);
    const [direction, setDirection] = useState(1);
    const [turn, setTurn] = useState(0);
    const [stopped, setStopped] = useState(false);
    const [held, setHeld] = useState(false);
    const [onScreen, setOnScreen] = useState(false);
    const reducedMotion = useReducedMotion();
    const { dir, t, content } = useLanguage();
    const { skillGroups } = content;
    const cycling = !stopped && !held && onScreen && !reducedMotion;
    const group = skillGroups[active];

    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.35 });
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    /* Every group's icons arrive behind the loader and stay decoded, so a group never comes in with empty tiles */
    const preloaded = useRef<HTMLImageElement[]>([]);
    useEffect(() => {
        preloaded.current = skillData.flatMap((group) => group.items.map((skill) => preloadImage(skillIcon(skill))));
    }, []);

    useEffect(() => {
        const tab = tabs.current[active];
        const list = tab?.parentElement;
        if (tab && list && list.scrollWidth > list.clientWidth) {
            /* Measured on screen, so it centres the tab whichever way the list reads */
            const box = tab.getBoundingClientRect();
            const frame = list.getBoundingClientRect();
            const shift = box.left + box.width / 2 - (frame.left + frame.width / 2);
            list.scrollBy({ left: shift, behavior: reducedMotion ? "auto" : "smooth" });
        }
    }, [active, reducedMotion]);

    useEffect(() => {
        if (leaving == null) return;
        const timer = window.setTimeout(() => setLeaving(null), LEAVE_MS + skillData[leaving].items.length * LEAVE_STAGGER_MS);
        return () => window.clearTimeout(timer);
    }, [leaving, turn]);

    /** `step` says which way the reel turns: 1 brings the next group in from the end of the line, -1 from its start. */
    const select = (index: number, step?: number, focus = false) => {
        const next = (index + GROUPS) % GROUPS;
        if (next === active) return;
        setDirection(step ?? (next > active ? 1 : -1));
        setLeaving(active);
        setTurn((value) => value + 1);
        setActive(next);
        if (focus) tabs.current[next]?.focus();
    };

    const onTabKey = (event: KeyboardEvent) => {
        const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
        const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
        const moves: Record<string, [number, number]> = {
            [forward]: [active + 1, 1],
            [back]: [active - 1, -1],
            Home: [0, -1],
            End: [GROUPS - 1, 1],
        };
        if (!(event.key in moves)) return;
        event.preventDefault();
        select(...moves[event.key], true);
    };

    const toggleLabel = stopped ? t.playSkills : t.pauseSkills;

    return (
        <div
            className="showcase"
            ref={ref}
            data-cycling={cycling}
            data-still={reducedMotion}
            style={
                {
                    "--rows-wide": Math.ceil(MOST_SKILLS / COLUMNS.wide),
                    "--rows-narrow": Math.ceil(MOST_SKILLS / COLUMNS.narrow),
                    "--dir": direction,
                } as CSSProperties
            }
            onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
            onPointerLeave={() => setHeld(false)}
        >
            <div className="showcase-stage" role="tabpanel" id="skills-panel" aria-labelledby={`skills-tab-${active}`}>
                <p className="showcase-meta" aria-hidden="true">
                    <span>{String(active + 1).padStart(2, "0")}</span> / {String(GROUPS).padStart(2, "0")}
                </p>
                <h3 key={turn}>{group.name}</h3>
                <div className="showcase-reel">
                    {leaving != null && <Icons key={`out-${turn}`} group={skillGroups[leaving]} leaving />}
                    <Icons key={`in-${turn}`} group={group} />
                </div>
            </div>
            <div className="showcase-controls">
                <div className="showcase-tabs" role="tablist" aria-label={t.skillGroups} onKeyDown={onTabKey}>
                    {skillGroups.map((item, index) => (
                        <button
                            key={index}
                            ref={(node) => {
                                tabs.current[index] = node;
                            }}
                            type="button"
                            role="tab"
                            id={`skills-tab-${index}`}
                            aria-selected={index === active}
                            aria-controls="skills-panel"
                            tabIndex={index === active ? 0 : -1}
                            onClick={() => select(index)}
                        >
                            {index === active && (
                                <span
                                    key={turn}
                                    className="showcase-timer"
                                    style={{ animationDuration: `${DWELL_MS}ms` }}
                                    onAnimationEnd={() => select(active + 1, 1)}
                                    aria-hidden="true"
                                />
                            )}
                            {item.name}
                        </button>
                    ))}
                </div>
                {!reducedMotion && (
                    <Tooltip content={toggleLabel}>
                        <button type="button" className="showcase-toggle" onClick={() => setStopped((value) => !value)}>
                            {stopped ? <Play className="icon" aria-hidden="true" /> : <Pause className="icon" aria-hidden="true" />}
                            <span className="visually-hidden">{toggleLabel}</span>
                        </button>
                    </Tooltip>
                )}
            </div>
        </div>
    );
};
