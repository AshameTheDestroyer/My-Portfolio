import { useCallback, useRef, type FC } from "react";
import { signatureStrokes } from "../data/signature";
import { useScene } from "../hooks/useScene";
import { asset, clamp } from "../lib";

/** Share of the drawing time each stroke takes: upper arc, the name, lower arc. */
const TIMES = [
    [0, 0.2],
    [0.16, 0.84],
    [0.8, 1],
];

export const Signature: FC = () => {
    const ref = useRef<HTMLElement>(null);
    const strokesRef = useRef<SVGMaskElement>(null);

    const onFrame = useCallback((pin: number, enter: number) => {
        // Starts while the page is still arriving, so the screen is never empty.
        const drawn = clamp((enter - 0.5 + pin) / 1.35);
        [...(strokesRef.current?.children ?? [])].forEach((stroke, index) => {
            const [from, to] = TIMES[index];
            const part = clamp((drawn - from) / (to - from));
            (stroke as SVGPathElement).style.strokeDashoffset = String(1 - part);
            // A zero-length dash with round caps would still show as a dot.
            (stroke as SVGPathElement).style.opacity = part > 0 ? "1" : "0";
        });
    }, []);
    const reduced = useScene(ref, onFrame);

    return (
        <footer className={`signature${reduced ? " is-still" : ""}`} ref={ref}>
            <div className="stage">
                <svg viewBox="0 0 910 830" role="img" aria-label="Signature of Hashem Wannous">
                    <mask id="signature-pen" maskUnits="userSpaceOnUse" x="0" y="0" width="910" height="830" ref={strokesRef}>
                        {signatureStrokes.map((d) => (
                            <path key={d} d={d} pathLength={1} />
                        ))}
                    </mask>
                    <image href={asset("images/signature.webp")} width="910" height="830" mask={reduced ? undefined : "url(#signature-pen)"} />
                </svg>
                <p>
                    Hashem Wannous, Damascus <a href="#home">Back to top</a>
                </p>
            </div>
        </footer>
    );
};
