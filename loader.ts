import type { HtmlTagDescriptor, IndexHtmlTransformContext, Plugin } from "vite";
import { signatureStrokes } from "./src/data/signature";
import { DEFAULT_LANG, LANGS } from "./src/i18n/languages";
import { META } from "./src/i18n/meta";

/* The logo's gold line is the signature drawn smaller: see LOGO_SCALE, LOGO_CENTER and ART_CENTER in Signature.tsx */
const LINE_TRANSFORM = "translate(314 305.5) scale(0.5222) translate(-454.81 -414.55)";
/** Share of the bar the script bundle stands for, filled while it downloads and before anything can be counted. */
const BUNDLE_SHARE = 0.3;
/**
 * Frees the page only if nothing arrives for this long, such as when the app never starts. Each step the app reports
 * starts the count again, and the app's own stall limit (pageLoader.ts) is shorter.
 */
const STALL_MS = 45000;

/** Rough length of each stroke from its points, so every stroke draws at the same speed. */
const strokeLength = (d: string) => {
    const numbers = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
    let length = 0;
    for (let i = 2; i + 1 < numbers.length; i += 2) {
        length += Math.hypot(numbers[i] - numbers[i - 2], numbers[i + 1] - numbers[i - 1]);
    }
    return length;
};

const lengths = signatureStrokes.map(strokeLength);
const total = lengths.reduce((sum, length) => sum + length, 0);
/** Where each stroke starts and ends along the whole line, from 0 to 1. */
const shares = lengths.map((_, index) => {
    const before = lengths.slice(0, index).reduce((sum, length) => sum + length, 0);
    return [before / total, (before + lengths[index]) / total].map((value) => Number(value.toFixed(4)));
});

const paths = signatureStrokes.map((d) => `<path pathLength="1" d="${d}"/>`).join("");

const markup = `<div id="page-loader" class="page-loader" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="${META[DEFAULT_LANG].loading}">
<div class="page-loader-ground"></div>
<div class="page-loader-mark"><svg viewBox="0 0 629 629" aria-hidden="true" focusable="false">
<defs>
<radialGradient id="page-loader-clay" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#0f4d42"/><stop offset="1" stop-color="#04241e"/></radialGradient>
<linearGradient id="page-loader-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2dcae"/><stop offset="1" stop-color="#c79c5c"/></linearGradient>
<clipPath id="page-loader-level"><rect class="page-loader-level" x="0" y="629" width="629" height="629"/></clipPath>
</defs>
<circle class="page-loader-hollow" cx="314.5" cy="314.5" r="285"/>
<circle cx="314.5" cy="314.5" r="285" fill="url(#page-loader-clay)" clip-path="url(#page-loader-level)"/>
<circle class="page-loader-rim" cx="314.5" cy="314.5" r="297.5"/>
<g class="page-loader-ghost" transform="${LINE_TRANSFORM}">${paths}</g>
<g class="page-loader-line" transform="${LINE_TRANSFORM}" stroke="url(#page-loader-gold)">${paths}</g>
</svg></div>
<p class="page-loader-label"><span class="page-loader-text">${META[DEFAULT_LANG].loading}</span><span class="page-loader-count" dir="ltr">0%</span></p>
</div>`;

const style = `html.is-page-loading{overflow:hidden}
.page-loader{position:fixed;inset:0;z-index:1000;display:grid;place-content:center;justify-items:center;gap:2rem;color:#b7b29c;font:500 .78rem/1.4 "Red Hat Mono",ui-monospace,"SFMono-Regular",Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;touch-action:none;overscroll-behavior:contain}
.page-loader[lang="ar"]{font:500 .95rem/1.4 system-ui,sans-serif;letter-spacing:normal}
.page-loader-ground{position:absolute;inset:0;background:radial-gradient(60% 55% at 50% 45%,#0b2523,#061413 70%,#030b0a)}
.page-loader-mark{position:relative;width:min(16rem,60vw,42vh);aspect-ratio:1;transform-origin:50% 50%}
.page-loader-mark svg{display:block;width:100%;height:100%;overflow:visible}
.page-loader-hollow{fill:#d9bd90;fill-opacity:.2}
.page-loader-rim{fill:none;stroke:#f3e8d2;stroke-width:25;opacity:.3}
.page-loader-ghost path,.page-loader-line path{fill:none;stroke-width:25;stroke-linecap:round;stroke-linejoin:round}
.page-loader-ghost path{stroke:#d9bd90;stroke-opacity:.16}
.page-loader-line path{stroke-dasharray:1 2;stroke-dashoffset:1;visibility:hidden}
.page-loader-label{position:relative;display:flex;gap:.9rem;margin:0}
.page-loader-count{min-width:4ch;color:#d9bd90;font-variant-numeric:tabular-nums}
html.page-loader-flying .site-header .brand img{opacity:0}`;

/* Runs before the app: picks the visitor's language, locks the page and draws the progress as it arrives */
const script = (arabicFonts: string[], base: string) => `(function () {
var loader = document.getElementById("page-loader");
var html = document.documentElement;
var strings = ${JSON.stringify(Object.fromEntries(LANGS.map((lang) => [lang, META[lang].loading])))};
var lang = "${DEFAULT_LANG}";
try {
    /* As src/i18n/route.ts reads it: /de and /ar name their language, and the bare address falls back to an old ?language= link, then the remembered choice */
    var first = location.pathname.slice(${JSON.stringify(base)}.length).split("/")[0].replace(/\\.html$/, "");
    lang = strings.hasOwnProperty(first) && first !== lang
        ? first
        : new URLSearchParams(location.search).get("language") || localStorage.getItem("language") || lang;
} catch (error) {}
if (!strings.hasOwnProperty(lang)) lang = "${DEFAULT_LANG}";
loader.lang = lang;
loader.dir = lang === "ar" ? "rtl" : "ltr";
loader.setAttribute("aria-label", strings[lang]);
loader.querySelector(".page-loader-text").textContent = strings[lang];
html.classList.add("is-page-loading");
if (lang === "ar") ${JSON.stringify(arabicFonts)}.forEach(function (href) {
    var link = document.createElement("link");
    link.rel = "preload"; link.as = "font"; link.type = "font/woff2"; link.crossOrigin = ""; link.href = href;
    document.head.appendChild(link);
});

var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
var shares = ${JSON.stringify(shares)};
var strokes = loader.querySelectorAll(".page-loader-line path");
var level = loader.querySelector(".page-loader-level");
var rim = loader.querySelector(".page-loader-rim");
var count = loader.querySelector(".page-loader-count");
var shown = 0, target = 0, frame = 0, last = 0, onFull = null;

var paint = function (p) {
    for (var i = 0; i < strokes.length; i++) {
        var drawn = Math.min(1, Math.max(0, (p - shares[i][0]) / (shares[i][1] - shares[i][0])));
        strokes[i].style.visibility = drawn > 0 ? "visible" : "hidden";
        strokes[i].style.strokeDashoffset = String(1 - drawn);
    }
    level.setAttribute("y", String(629 * (1 - p)));
    rim.style.opacity = String(0.3 + 0.7 * p);
    var percent = Math.round(p * 100);
    count.textContent = percent + "%";
    loader.setAttribute("aria-valuenow", String(percent));
};

var tick = function (now) {
    var step = Math.min(now - last, 64);
    last = now;
    /* Eases towards what has arrived, but never slower than the whole line in 0.4 s, so the end is not held back */
    shown = Math.min(target, shown + Math.max((target - shown) * (1 - Math.exp(-step / 140)), step / 400));
    paint(shown);
    frame = shown < target ? requestAnimationFrame(tick) : 0;
    if (shown >= 1 && onFull) { var done = onFull; onFull = null; done(); }
};

var set = function (value) {
    target = Math.max(target, Math.min(1, value));
    if (reduced) {
        shown = target;
        paint(shown);
        if (shown >= 1 && onFull) { var done = onFull; onFull = null; done(); }
    } else if (!frame) {
        last = performance.now() - 16;
        frame = requestAnimationFrame(tick);
    }
};

var creep = setInterval(function () { set(target + (${BUNDLE_SHARE} - target) * 0.06); }, 100);

var free = function () {
    if (!loader.isConnected) return;
    loader.remove();
    html.classList.remove("is-page-loading");
    var root = document.getElementById("root");
    root.inert = false;
    root.removeAttribute("aria-busy");
};
var stall = setTimeout(free, ${STALL_MS});

window.pageLoader = {
    reduced: reduced,
    track: function (fraction) {
        clearInterval(creep);
        clearTimeout(stall);
        stall = setTimeout(free, ${STALL_MS});
        set(${BUNDLE_SHARE} + ${1 - BUNDLE_SHARE} * fraction);
    },
    whenFull: function (callback) {
        if (shown >= 1) callback(); else onFull = callback;
    }
};
})();`;

const fontPreload = (href: string): HtmlTagDescriptor => ({
    tag: "link",
    attrs: { rel: "preload", as: "font", type: "font/woff2", href, crossorigin: "" },
    injectTo: "head",
});

/** Hashed font files from the build, found by the start of their names. */
const fontsIn = (ctx: IndexHtmlTransformContext, base: string, names: string[]) =>
    Object.keys(ctx.bundle ?? {})
        .filter((file) => file.endsWith(".woff2") && names.some((name) => file.startsWith(`assets/${name}-`)))
        .map((file) => `${base}${file}`);

/**
 * Covers the page with the logo until the app says it is ready (src/pageLoader.ts). Everything the loader needs is
 * written into index.html, so it paints before the script bundle arrives. Also preloads the hero picture and the
 * fonts, which the page would otherwise only find once its script and styles have run.
 */
export function loader(): Plugin {
    let base = "/";
    return {
        name: "portfolio-loader",
        configResolved(config) {
            base = config.base;
        },
        transformIndexHtml(html, ctx) {
            const latin = fontsIn(ctx, base, ["figtree-latin-700-normal", "figtree-latin-800-normal", "red-hat-mono-latin-400-normal", "red-hat-mono-latin-700-normal"]);
            const arabic = fontsIn(ctx, base, ["el-messiri-arabic-400-normal", "lalezar-arabic-400-normal"]);
            const tags: HtmlTagDescriptor[] = [
                { tag: "style", children: style, injectTo: "head" },
                {
                    tag: "link",
                    attrs: { rel: "preload", as: "image", href: `${base}images/character/hero.webp`, fetchpriority: "high" },
                    injectTo: "head",
                },
                { tag: "link", attrs: { rel: "preload", as: "image", href: `${base}images/logo.webp` }, injectTo: "head" },
                ...latin.map(fontPreload),
            ];
            return {
                html: html.replace("<body>", `<body>\n${markup}\n<script>${script(arabic, base)}</script>`),
                tags,
            };
        },
    };
}
