import * as resume from "../data/resume";
import { ar } from "../data/resume.ar";
import { de } from "../data/resume.de";
import { formatRange } from "./dates";
import type { Lang } from "./languages";
import { STRINGS } from "./strings";

type RoleText = { title: string; label: string; imageAlt: string; bullets: string[] };
type ProjectText = { name: string; title: string; short: string; imageAlt: string; bullets: string[]; note?: string; indexLabel?: string };

/** The résumé's words in one language. Roles and projects are keyed by their picture, employers by their English name. */
export type ResumeText = {
    /** The summary around the word that is carved into it. */
    summary: [before: string, carved: string, after: string];
    languages: { name: string; level: string }[];
    employers: Record<string, { employer?: string; place: string }>;
    roles: Record<string, RoleText>;
    projects: Record<string, ProjectText>;
    education: { degree: string; school: string; place: string; detail?: string }[];
    skillGroups: string[];
    /** Skills whose names are words rather than product names. */
    skills: Record<string, string>;
};

const [before, after] = resume.summary.split(/\bcarve\b/);

const TEXT: Partial<Record<Lang, ResumeText>> = { de, ar };

const build = (lang: Lang) => {
    const text = TEXT[lang];
    const present = STRINGS[lang].present;
    return {
        summary: text?.summary ?? ([before, "carve", after] as const),
        languages: resume.languages.map((language, index) => ({ ...language, ...text?.languages[index] })),
        experience: resume.experience.map((job) => ({
            ...job,
            ...text?.employers[job.employer],
            roles: job.roles.map((role) => ({
                ...role,
                ...text?.roles[role.image],
                dates: formatRange(role.from, role.to, lang, present),
            })),
        })),
        projects: resume.projects.map((project) => {
            const translated = text?.projects[project.image];
            return {
                ...project,
                indexLabel: project.title.startsWith("Ministry") ? "Ministry" : (translated?.title ?? project.title),
                ...translated,
            };
        }),
        education: resume.education.map((item, index) => ({
            ...item,
            ...text?.education[index],
            dates: formatRange(item.from, item.to, lang, present),
        })),
        skillGroups: resume.skillGroups.map((group, index) => ({
            name: text?.skillGroups[index] ?? group.name,
            items: group.items.map((skill) => ({ skill, label: text?.skills[skill] ?? skill })),
        })),
    };
};

export type Content = ReturnType<typeof build>;
export type Project = Content["projects"][number];

const cache = new Map<Lang, Content>();

export const contentFor = (lang: Lang) => {
    let content = cache.get(lang);
    if (content == null) cache.set(lang, (content = build(lang)));
    return content;
};
