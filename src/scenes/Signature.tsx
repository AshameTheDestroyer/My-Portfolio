import { useCallback, useRef, type FC } from "react";
import { signatureStrokes } from "../data/signature";
import { useScene } from "../hooks/useScene";
import { asset, clamp } from "../lib";

/** Share of the drawing time each stroke takes: upper arc, the name, lower arc. */
const TIMES = [
    [0, 0.2],
    [0.16, 0.84],
    [0.8, 1],
] as const;

export const Signature: FC = () => {
    const ref = useRef<HTMLElement>(null);
    const imageRef = useRef<SVGImageElement>(null);
    const maskRef = useRef<SVGMaskElement>(null);

    const reveal = useCallback((drawn: number) => {
        const image = imageRef.current;
        const mask = maskRef.current;
        if (image == null || mask == null) return;
        // The finished mark is the untouched artwork, with no mask edge left on it.
        if (drawn >= 1) {
            image.removeAttribute("mask");
            return;
        }
        image.setAttribute("mask", "url(#signature-pen)");
        const punches = mask.querySelectorAll<SVGPathElement>("path.punch");
        const reveals = mask.querySelectorAll<SVGPathElement>("path.reveal");
        signatureStrokes.forEach((_, index) => {
            const [from, to] = TIMES[index];
            const part = clamp((drawn - from) / (to - from));
            const punch = punches[index];
            const path = reveals[index];
            if (punch) punch.style.opacity = part < 1 ? "1" : "0";
            if (path == null) return;
            path.style.strokeDashoffset = String(1 - part);
            // A zero-length dash with round caps would still show as a dot.
            path.style.opacity = part > 0 ? "1" : "0";
        });
    }, []);

    const onFrame = useCallback(
        (pin: number, enter: number) => {
            // Starts while the page is still arriving, so the screen is never empty.
            reveal(clamp((enter - 0.5 + pin) / 1.35));
        },
        [reveal],
    );
    const reduced = useScene(ref, onFrame);

    return (
        <footer className={`signature${reduced ? " is-still" : ""}`} ref={ref}>
            <div className="stage">
                <div className="mark">
                    <svg viewBox="0 0 910 830" role="img" aria-label="Signature of Hashem Wannous">
                        <mask
                            id="signature-pen"
                            maskUnits="userSpaceOnUse"
                            maskType="luminance"
                            x="-48"
                            y="-48"
                            width="1006"
                            height="926"
                            ref={maskRef}
                        >
                            {signatureStrokes.map((d) => (
                                <path key={`punch-${d}`} className="punch" d={d} />
                            ))}
                            {signatureStrokes.map((d) => (
                                <path
                                    key={d}
                                    className="reveal"
                                    d={d}
                                    pathLength={1}
                                    strokeDashoffset={1}
                                    opacity={0}
                                />
                            ))}
                        </mask>
                        <image
                            ref={imageRef}
                            href={asset("images/signature.webp")}
                            width="910"
                            height="830"
                            mask={reduced ? undefined : "url(#signature-pen)"}
                        />
                    </svg>
                </div>
                <p>
                    Hashem Wannous, Damascus <a href="#home">Back to top</a>
                </p>
            </div>
        </footer>
    );
};
