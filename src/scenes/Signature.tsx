import { Linkedin } from "lucide-react";
import { useCallback, useEffect, useId, useRef, type FC } from "react";
import { ExternalLink } from "../components/ExternalLink";
import { links } from "../data/resume";
import { useScene } from "../hooks/useScene";
import { useLanguage } from "../i18n/language";
import { asset, clamp } from "../lib";
import { holdPage } from "../pageLoader";
import type { SignatureJob } from "./signature.worker";
import { ART_H, ART_W, SCENE, type LineArt } from "./signatureArt";

/** The line art takes seconds of work, so it is built off the main thread while the loader is still up. */
const buildInWorker = (job: SignatureJob) =>
    new Promise<LineArt>((resolve, reject) => {
        const worker = new Worker(new URL("./signature.worker.ts", import.meta.url), { type: "module" });
        worker.onmessage = ({ data }: MessageEvent<LineArt>) => {
            worker.terminate();
            resolve(data);
        };
        worker.onerror = (event) => {
            worker.terminate();
            reject(event);
        };
        worker.postMessage(job, [job.signature.buffer, job.logo.buffer]);
    });

const loadImage = (path: string) => {
    const image = new Image();
    image.src = asset(path);
    return image.decode().then(() => image);
};

const smooth = (t: number) => t * t * (3 - 2 * t);

export const Signature: FC = () => {
    const ref = useRef<HTMLElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const progressRef = useRef(0);
    const paintRef = useRef<(progress: number) => void>(() => {});

    const onFrame = useCallback((pin: number, enter: number) => {
        // Starts while the page is still arriving, so the screen is never empty.
        const progress = enter - 0.5 + pin;
        progressRef.current = progress;
        paintRef.current(progress);
    }, []);
    const reduced = useScene(ref, onFrame);
    const { t } = useLanguage();
    const contributorsId = useId();

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext("2d");
        if (!context) return;

        let cancelled = false;
        const logoCanvas = document.createElement("canvas");
        logoCanvas.width = SCENE;
        logoCanvas.height = SCENE;
        const logoContext = logoCanvas.getContext("2d", { willReadFrequently: true });
        const showLogo = () => {
            context.clearRect(0, 0, SCENE, SCENE);
            context.drawImage(logoCanvas, 0, 0);
        };

        /* The loader stays up until the scene can draw, so it never appears or stalls while someone scrolls */
        const loading = Promise.all([loadImage("images/logo-full.webp"), loadImage("images/signature.webp")]).then(
            async ([logo, signature]) => {
                if (cancelled || !logoContext) return;
                logoContext.imageSmoothingQuality = "high";
                logoContext.drawImage(logo, 0, 0, SCENE, SCENE);
                if (reduced) {
                    showLogo();
                    return;
                }

                const art = document.createElement("canvas");
                art.width = ART_W;
                art.height = ART_H;
                const artContext = art.getContext("2d", { willReadFrequently: true });
                if (!artContext) return;
                artContext.drawImage(signature, 0, 0, ART_W, ART_H);
                const line = await buildInWorker({
                    signature: artContext.getImageData(0, 0, ART_W, ART_H).data,
                    logo: logoContext.getImageData(0, 0, SCENE, SCENE).data,
                }).catch(() => null);
                if (cancelled) return;
                if (line == null) {
                    showLogo();
                    return;
                }
                const frame = context.createImageData(SCENE, SCENE);

                const paint = (progress: number) => {
                    const drawn = clamp(progress / 1.2);
                    const disc = smooth(clamp((progress - 1.22) / 0.2));
                    if (disc >= 1) {
                        showLogo();
                        return;
                    }

                    const dst = frame.data;
                    for (let k = 0; k < line.index.length; k++) {
                        const o = line.index[k] * 4;
                        if (line.appear[k] <= drawn) {
                            const s = k * 4;
                            dst[o] = line.rgba[s];
                            dst[o + 1] = line.rgba[s + 1];
                            dst[o + 2] = line.rgba[s + 2];
                            dst[o + 3] = line.rgba[s + 3];
                        } else {
                            dst[o + 3] = 0;
                        }
                    }
                    context.putImageData(frame, 0, 0);
                    if (disc > 0) {
                        context.globalAlpha = disc;
                        context.drawImage(logoCanvas, 0, 0);
                        context.globalAlpha = 1;
                    }
                };

                paintRef.current = paint;
                paint(progressRef.current);
            },
        );
        holdPage(loading);

        return () => {
            cancelled = true;
            paintRef.current = () => {};
        };
    }, [reduced]);

    return (
        <footer id="brand" className={`signature${reduced ? " is-still" : ""}`} ref={ref} aria-label={t.brand}>
            <div className="stage">
                <canvas
                    ref={canvasRef}
                    width={SCENE}
                    height={SCENE}
                    role="img"
                    aria-label={t.monogram}
                />
                <div className="contributors">
                    <p className="contributors-label" id={contributorsId}>
                        {t.contributors}
                    </p>
                    <ul aria-labelledby={contributorsId}>
                        {[
                            { person: t.developer, href: links.linkedin },
                            { person: t.designer, href: links.designerLinkedin },
                        ].map(({ person, href }) => (
                            <li key={href}>
                                <ExternalLink href={href} destination={href.replace(/^https:\/\/www\.|\/$/g, "")} icon={Linkedin}>
                                    {person.name}: {person.role}
                                </ExternalLink>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </footer>
    );
};
