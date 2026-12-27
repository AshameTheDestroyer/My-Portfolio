import type { HtmlTagDescriptor, Plugin } from "vite";
import { links } from "./src/data/resume";
import { DEFAULT_LANG, LANGS, type Lang } from "./src/i18n/languages";
import { META } from "./src/i18n/meta";

const NAME = "Hashem Wannous";
const { role: ROLE, title: TITLE, description: DESCRIPTION, imageAlt: IMAGE_ALT, locale: LOCALE } = META[DEFAULT_LANG];
const IMAGE = { path: "og-image.jpg", width: 1200, height: 630, type: "image/jpeg" };

const meta = (key: "name" | "property", name: string, content: string | number): HtmlTagDescriptor => ({
    tag: "meta",
    attrs: { [key]: name, content: String(content) },
    injectTo: "head",
});

/** The site's address with one trailing slash, or undefined when it is not set. */
const normalise = (value: string | undefined) => {
    if (!value?.trim()) return undefined;
    const url = new URL(value.trim());
    url.pathname = url.pathname.replace(/\/*$/, "/");
    return url.href;
};

/**
 * Writes the search and share tags into the page, and robots.txt and sitemap.xml next to it. Every absolute address
 * comes from VITE_SITE_URL; without it the build still works, and only the tags that need an address are left out.
 */
export function seo(siteUrl: string | undefined): Plugin {
    const site = normalise(siteUrl);
    const absolute = (path: string) => (site ? new URL(path, site).href : undefined);
    const image = absolute(IMAGE.path);
    /* English is the bare address; the others add ?language= */
    const localised = (lang: Lang) => (site && lang !== DEFAULT_LANG ? `${site}?language=${lang}` : site);
    const alternates: HtmlTagDescriptor[] = site
        ? [
              ...LANGS.map((lang) => ({ lang, href: localised(lang) })),
              { lang: "x-default", href: site },
          ].map(({ lang, href }) => ({ tag: "link", attrs: { rel: "alternate", hreflang: lang, href }, injectTo: "head" }))
        : [];

    const person = {
        "@context": "https://schema.org",
        "@type": "Person",
        name: NAME,
        jobTitle: ROLE,
        ...(site && { url: site, image }),
        address: { "@type": "PostalAddress", addressLocality: "Damascus", addressCountry: "SY" },
        sameAs: [links.github, links.linkedin],
    };

    const tags: HtmlTagDescriptor[] = [
        { tag: "title", children: TITLE, injectTo: "head" },
        meta("name", "description", DESCRIPTION),
        meta("name", "author", NAME),
        meta("name", "robots", "index, follow, max-image-preview:large"),
        ...(site ? [{ tag: "link", attrs: { rel: "canonical", href: site }, injectTo: "head" } as HtmlTagDescriptor] : []),
        ...alternates,
        meta("property", "og:type", "profile"),
        meta("property", "og:site_name", NAME),
        meta("property", "og:locale", LOCALE),
        ...LANGS.filter((lang) => lang !== DEFAULT_LANG).map((lang) => meta("property", "og:locale:alternate", META[lang].locale)),
        meta("property", "og:title", TITLE),
        meta("property", "og:description", DESCRIPTION),
        ...(site ? [meta("property", "og:url", site)] : []),
        ...(image
            ? [
                  meta("property", "og:image", image),
                  meta("property", "og:image:type", IMAGE.type),
                  meta("property", "og:image:width", IMAGE.width),
                  meta("property", "og:image:height", IMAGE.height),
                  meta("property", "og:image:alt", IMAGE_ALT),
              ]
            : []),
        meta("property", "profile:first_name", "Hashem"),
        meta("property", "profile:last_name", "Wannous"),
        meta("name", "twitter:card", image ? "summary_large_image" : "summary"),
        meta("name", "twitter:title", TITLE),
        meta("name", "twitter:description", DESCRIPTION),
        ...(image ? [meta("name", "twitter:image", image), meta("name", "twitter:image:alt", IMAGE_ALT)] : []),
        {
            tag: "script",
            attrs: { type: "application/ld+json" },
            /* "<" escaped, so no text in the data can close the script early */
            children: JSON.stringify(person).replace(/</g, "\\u003c"),
            injectTo: "head",
        },
    ];

    return {
        name: "portfolio-seo",
        transformIndexHtml: () => tags,
        configResolved(config) {
            if (config.command === "build" && !site) {
                config.logger.warn(
                    "\nVITE_SITE_URL is not set: the canonical and hreflang links, og:url, the share image and sitemap.xml are left out.\n",
                );
            }
        },
        generateBundle() {
            const robots = ["User-agent: *", "Allow: /", ...(site ? ["", `Sitemap: ${absolute("sitemap.xml")}`] : []), ""];
            this.emitFile({ type: "asset", fileName: "robots.txt", source: robots.join("\n") });
            if (!site) return;
            const lastmod = new Date().toISOString().slice(0, 10);
            const alternateLinks = [
                ...LANGS.map((lang) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${localised(lang)}"/>`),
                `<xhtml:link rel="alternate" hreflang="x-default" href="${site}"/>`,
            ];
            const sitemap = [
                '<?xml version="1.0" encoding="UTF-8"?>',
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
                ...LANGS.map((lang) =>
                    [`    <url>`, `        <loc>${localised(lang)}</loc>`, `        <lastmod>${lastmod}</lastmod>`, ...alternateLinks.map((link) => `        ${link}`), "    </url>"].join("\n"),
                ),
                "</urlset>",
                "",
            ];
            this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap.join("\n") });
        },
    };
}
