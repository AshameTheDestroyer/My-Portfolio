import type { Lang } from "./languages";

/** The page title and description in each language, for the browser tab and for seo.ts, and the loader's label for loader.ts. */
export const META: Record<Lang, { role: string; title: string; description: string; imageAlt: string; locale: string; loading: string }> = {
    en: {
        role: "Software Engineer and Full-Stack Developer",
        title: "Hashem Wannous – Software Engineer and Full-Stack Developer",
        description:
            "Portfolio of Hashem Wannous, Software Engineer and Full-Stack Developer in Damascus, Syria: projects, experience, skills, education, certificates and contact.",
        imageAlt:
            "Hashem Wannous, Software Engineer and Full-Stack Developer, beside his clay figure in a green hoodie holding a laptop, with his gold monogram",
        locale: "en_US",
        loading: "Loading the portfolio",
    },
    de: {
        role: "Softwareingenieur und Full-Stack-Entwickler",
        title: "Hashem Wannous – Softwareingenieur und Full-Stack-Entwickler",
        description:
            "Portfolio von Hashem Wannous, Softwareingenieur und Full-Stack-Entwickler in Damaskus, Syrien: Projekte, Erfahrung, Fähigkeiten, Ausbildung, Zertifikate und Kontakt.",
        imageAlt:
            "Hashem Wannous, Softwareingenieur und Full-Stack-Entwickler, neben seiner Tonfigur im grünen Hoodie mit Laptop und seinem goldenen Monogramm",
        locale: "de_DE",
        loading: "Portfolio wird geladen",
    },
    ar: {
        role: "مهندس برمجيات ومطوّر Full-Stack",
        title: "هاشم ونّوس – مهندس برمجيات ومطوّر Full-Stack",
        description:
            "معرض أعمال هاشم ونّوس، مهندس برمجيات ومطوّر Full-Stack في دمشق، سوريا: المشاريع والخبرات والمهارات والتعليم والشهادات ووسائل التواصل.",
        imageAlt: "هاشم ونّوس، مهندس برمجيات ومطوّر Full-Stack، بجانب مجسّمه الطيني بهودي أخضر يحمل حاسوبًا محمولًا، مع شعاره الذهبي",
        locale: "ar_SY",
        loading: "جارٍ تحميل معرض الأعمال",
    },
};
