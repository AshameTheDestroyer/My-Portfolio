import type { Plugin } from "vite";
import { links, summary } from "./src/data/resume";
import { ar } from "./src/data/resume.ar";
import { de } from "./src/data/resume.de";
import { DEFAULT_LANG, dirOf, LANGS, type Lang } from "./src/i18n/languages";
import { META } from "./src/i18n/meta";
import { STRINGS } from "./src/i18n/strings";

const SUMMARY: Record<Lang, string> = { en: summary, de: de.summary.join(""), ar: ar.summary.join("") };

const ROOT = '<div id="root" inert aria-busy="true">';

const IMAGE = { width: 1200, height: 630, type: "image/jpeg" };

const escape = (value: string | number) =>
    String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const meta = (key: "name" | "property", name: string, content: string | number) =>
    `<meta ${key}="${name}" content="${escape(content)}" />`;

const link = (attrs: Record<string, string>) =>
    `<link ${Object.entries(attrs)
        .map(([name, value]) => `${name}="${escape(value)}"`)
        .join(" ")} />`;

/** The site's address with one trailing slash, or undefined when it is not set. */
const normalise = (value: string | undefined) => {
    if (!value?.trim()) return undefined;
    const url = new URL(value.trim());
    url.pathname = url.pathname.replace(/\/*$/, "/");
    return url.href;
};

/**
 * Writes each language's search and share tags, and its name, role and summary, into its own page: English into
 * index.html, German into de.html and de/index.html, Arabic into ar.html and ar/index.html, so /de and /ar answer with
 * their own tags and text before any script runs. Also writes robots.txt and sitemap.xml. Every absolute address comes from VITE_SITE_URL; without it the build
 * still works, and only the tags that need an address are left out.
 */
export function seo(siteUrl: string | undefined): Plugin {
    const site = normalise(siteUrl);
    const absolute = (path: string) => (site ? new URL(path, site).href : undefined);
    /* English is the bare address; the others add their code, as src/i18n/route.ts does */
    const pageOf = (lang: Lang) => (site && lang !== DEFAULT_LANG ? `${site}${lang}` : site);
    const alternates = site
        ? [...LANGS.map((lang) => ({ lang, href: pageOf(lang)! })), { lang: "x-default", href: site }].map(({ lang, href }) =>
              link({ rel: "alternate", hreflang: lang, href }),
          )
        : [];

    const head = (lang: Lang) => {
        const { name, firstName, lastName, city, role, title, description, image: imagePath, imageAlt, locale } = META[lang];
        const page = pageOf(lang);
        const image = absolute(imagePath);
        const person = {
            "@type": "Person",
            ...(site && { "@id": `${site}#person` }),
            name,
            alternateName: LANGS.map((other) => META[other].name).filter((other) => other !== name)[0],
            jobTitle: role,
            ...(site && { url: site, image }),
            address: { "@type": "PostalAddress", addressLocality: city, addressCountry: "SY" },
            sameAs: [links.github, links.linkedin],
        };
        const webPage = {
            "@type": "ProfilePage",
            ...(site && { "@id": page, url: page }),
            name: title,
            description,
            inLanguage: lang,
            mainEntity: person,
        };
        return [
            `<title>${escape(title)}</title>`,
            meta("name", "description", description),
            meta("name", "author", name),
            meta("name", "robots", "index, follow, max-image-preview:large"),
            ...(page ? [link({ rel: "canonical", href: page })] : []),
            ...alternates,
            meta("property", "og:type", "profile"),
            meta("property", "og:site_name", name),
            meta("property", "og:locale", locale),
            ...LANGS.filter((other) => other !== lang).map((other) => meta("property", "og:locale:alternate", META[other].locale)),
            meta("property", "og:title", title),
            meta("property", "og:description", description),
            ...(page ? [meta("property", "og:url", page)] : []),
            ...(image
                ? [
                      meta("property", "og:image", image),
                      meta("property", "og:image:type", IMAGE.type),
                      meta("property", "og:image:width", IMAGE.width),
                      meta("property", "og:image:height", IMAGE.height),
                      meta("property", "og:image:alt", imageAlt),
                  ]
                : []),
            meta("property", "profile:first_name", firstName),
            meta("property", "profile:last_name", lastName),
            meta("name", "twitter:card", image ? "summary_large_image" : "summary"),
            meta("name", "twitter:title", title),
            meta("name", "twitter:description", description),
            ...(image ? [meta("name", "twitter:image", image), meta("name", "twitter:image:alt", imageAlt)] : []),
            /* "<" escaped, so no text in the data can close the script early */
            `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...webPage }).replace(/</g, "\\u003c")}</script>`,
        ]
            .map((tag) => `        ${tag}`)
            .join("\n");
    };

    /* What the page is about, for readers that do not run scripts. React replaces it on mount, and until then it sits under the loader */
    const body = (lang: Lang) =>
        `<main><h1>${escape(META[lang].name)}</h1><p>${escape(STRINGS[lang].role)}</p><p>${escape(SUMMARY[lang])}</p></main>`;

    return {
        name: "portfolio-seo",
        transformIndexHtml(html) {
            if (!html.includes(`${ROOT}</div>`)) throw new Error("index.html has no empty #root to write the page's summary into");
            return html.replace("</head>", `${head(DEFAULT_LANG)}\n    </head>`).replace(`${ROOT}</div>`, `${ROOT}${body(DEFAULT_LANG)}</div>`);
        },
        configResolved(config) {
            if (config.command === "build" && !site) {
                config.logger.warn(
                    "\nVITE_SITE_URL is not set: the canonical and hreflang links, og:url, the share image and sitemap.xml are left out.\n",
                );
            }
        },
        generateBundle: {
            order: "post",
            handler(_, bundle) {
                const index = bundle["index.html"];
                if (index?.type !== "asset") this.error("index.html is missing from the bundle, so /de and /ar cannot be written");
                const english = String(index.source);
                const block = head(DEFAULT_LANG);
                const content = body(DEFAULT_LANG);
                if (!english.includes(block)) this.error("The English tags are missing from index.html");
                if (!english.includes(content)) this.error("The English summary is missing from index.html");
                for (const lang of LANGS.filter((other) => other !== DEFAULT_LANG)) {
                    const source = english
                        .replace(block, () => head(lang))
                        .replace(content, () => body(lang))
                        .replace(/<html lang="[^"]*"/, `<html lang="${lang}" dir="${dirOf(lang)}"`);
                    /* GitHub Pages answers /de with de.html and /de/ with de/index.html */
                    this.emitFile({ type: "asset", fileName: `${lang}.html`, source });
                    this.emitFile({ type: "asset", fileName: `${lang}/index.html`, source });
                }

                const robots = ["User-agent: *", "Allow: /", ...(site ? ["", `Sitemap: ${absolute("sitemap.xml")}`] : []), ""];
                this.emitFile({ type: "asset", fileName: "robots.txt", source: robots.join("\n") });
                if (!site) return;
                const lastmod = new Date().toISOString().slice(0, 10);
                const alternateLinks = [
                    ...LANGS.map((lang) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${pageOf(lang)}"/>`),
                    `<xhtml:link rel="alternate" hreflang="x-default" href="${site}"/>`,
                ];
                const sitemap = [
                    '<?xml version="1.0" encoding="UTF-8"?>',
                    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
                    ...LANGS.map((lang) =>
                        [`    <url>`, `        <loc>${pageOf(lang)}</loc>`, `        <lastmod>${lastmod}</lastmod>`, ...alternateLinks.map((line) => `        ${line}`), "    </url>"].join("\n"),
                    ),
                    "</urlset>",
                    "",
                ];
                this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap.join("\n") });
            },
        },
    };
}
