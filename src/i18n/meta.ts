import type { Lang } from "./languages";

/**
 * Each language's page title, description and share image, for the browser tab and for seo.ts, and the loader's
 * label for loader.ts.
 */
export const META: Record<
    Lang,
    {
        name: string;
        firstName: string;
        lastName: string;
        city: string;
        role: string;
        title: string;
        description: string;
        image: string;
        imageAlt: string;
        locale: string;
        loading: string;
    }
> = {
    en: {
        name: "Hashem Wannous",
        firstName: "Hashem",
        lastName: "Wannous",
        city: "Damascus",
        role: "Software Engineer and Full-Stack Developer",
        title: "Hashem Wannous – Software Engineer and Full-Stack Developer",
        description:
            "Portfolio of Hashem Wannous, Software Engineer and Full-Stack Developer in Damascus, Syria: projects, experience, skills, education, certificates and contact.",
        image: "og-image.jpg",
        imageAlt:
            "Hashem Wannous, Software Engineer and Full-Stack Developer, beside his clay figure in a green hoodie holding a laptop, with his gold monogram",
        locale: "en_US",
        loading: "Loading the portfolio",
    },
    de: {
        name: "Hashem Wannous",
        firstName: "Hashem",
        lastName: "Wannous",
        city: "Damaskus",
        role: "Softwareingenieur und Full-Stack-Entwickler",
        title: "Hashem Wannous – Softwareingenieur und Full-Stack-Entwickler",
        description:
            "Portfolio von Hashem Wannous, Softwareingenieur und Full-Stack-Entwickler in Damaskus, Syrien: Projekte, Erfahrung, Fähigkeiten, Ausbildung, Zertifikate und Kontakt.",
        image: "og-image-de.jpg",
        imageAlt:
            "Hashem Wannous, Softwareingenieur und Full-Stack-Entwickler, neben seiner Tonfigur im grünen Hoodie mit Laptop und seinem goldenen Monogramm",
        locale: "de_DE",
        loading: "Portfolio wird geladen",
    },
    ar: {
        name: "هاشم ونّوس",
        firstName: "هاشم",
        lastName: "ونّوس",
        city: "دمشق",
        role: "مهندس برمجيات ومطوّر Full-Stack",
        title: "هاشم ونّوس – مهندس برمجيات ومطوّر Full-Stack",
        description:
            "معرض أعمال هاشم ونّوس، مهندس برمجيات ومطوّر Full-Stack في دمشق، سوريا: المشاريع والخبرات والمهارات والتعليم والشهادات ووسائل التواصل.",
        image: "og-image-ar.jpg",
        imageAlt: "هاشم ونّوس، مهندس برمجيات ومطوّر Full-Stack، بجانب مجسّمه الطيني بهودي أخضر يحمل حاسوبًا محمولًا، مع شعاره الذهبي",
        locale: "ar_SY",
        loading: "جارٍ تحميل معرض الأعمال",
    },
};
