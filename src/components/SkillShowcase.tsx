import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type FC, type KeyboardEvent } from "react";
import { skillGroups } from "../data/resume";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { asset } from "../lib";

/** How long each group stays before the next one comes in. */
const DWELL_MS = 5200;
const COLUMNS = { wide: 5, narrow: 4 };
const MOST_SKILLS = Math.max(...skillGroups.map((group) => group.items.length));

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

export const SkillShowcase: FC = () => {
    const ref = useRef<HTMLDivElement>(null);
    const tabs = useRef<(HTMLButtonElement | null)[]>([]);
    const [active, setActive] = useState(0);
    const [stopped, setStopped] = useState(false);
    const [held, setHeld] = useState(false);
    const [onScreen, setOnScreen] = useState(false);
    const reducedMotion = useReducedMotion();
    const cycling = !stopped && !held && onScreen && !reducedMotion;
    const group = skillGroups[active];

    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.35 });
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        for (const skill of skillGroups[(active + 1) % skillGroups.length].items) new Image().src = skillIcon(skill);
        const tab = tabs.current[active];
        const list = tab?.parentElement;
        if (tab && list && list.scrollWidth > list.clientWidth) {
            list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: reducedMotion ? "auto" : "smooth" });
        }
    }, [active, reducedMotion]);

    const select = (index: number, focus = false) => {
        const next = (index + skillGroups.length) % skillGroups.length;
        setActive(next);
        if (focus) tabs.current[next]?.focus();
    };

    const onTabKey = (event: KeyboardEvent) => {
        const moves: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: skillGroups.length - 1 };
        if (!(event.key in moves)) return;
        event.preventDefault();
        select(moves[event.key], true);
    };

    return (
        <div
            className="showcase"
            ref={ref}
            data-cycling={cycling}
            style={
                {
                    "--rows-wide": Math.ceil(MOST_SKILLS / COLUMNS.wide),
                    "--rows-narrow": Math.ceil(MOST_SKILLS / COLUMNS.narrow),
                } as CSSProperties
            }
            onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
            onPointerLeave={() => setHeld(false)}
        >
            <div className="showcase-stage" role="tabpanel" id="skills-panel" aria-labelledby={`skills-tab-${active}`}>
                <p className="showcase-meta" aria-hidden="true">
                    <span>{String(active + 1).padStart(2, "0")}</span> / {String(skillGroups.length).padStart(2, "0")}
                </p>
                <h3 key={group.name}>{group.name}</h3>
                <ul key={active} className="showcase-icons">
                    {group.items.map((skill, index) => (
                        <li key={skill} style={{ "--i": index } as CSSProperties}>
                            <img src={skillIcon(skill)} width={192} height={192} alt="" decoding="async" />
                            <span>{skill}</span>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="showcase-controls">
                <div className="showcase-tabs" role="tablist" aria-label="Skill groups" onKeyDown={onTabKey}>
                    {skillGroups.map((item, index) => (
                        <button
                            key={item.name}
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
                            {item.name}
                            {index === active && (
                                <span
                                    className="showcase-timer"
                                    style={{ animationDuration: `${DWELL_MS}ms` }}
                                    onAnimationEnd={() => select(active + 1)}
                                    aria-hidden="true"
                                />
                            )}
                        </button>
                    ))}
                </div>
                {!reducedMotion && (
                    <button
                        type="button"
                        className="showcase-toggle"
                        onClick={() => setStopped((value) => !value)}
                        title={stopped ? "Play the skills" : "Pause the skills"}
                    >
                        {stopped ? <Play className="icon" aria-hidden="true" /> : <Pause className="icon" aria-hidden="true" />}
                        <span className="visually-hidden">{stopped ? "Play the skills" : "Pause the skills"}</span>
                    </button>
                )}
            </div>
        </div>
    );
};
