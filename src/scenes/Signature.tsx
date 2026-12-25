import { useCallback, useEffect, useRef, type FC } from "react";
import { useScene } from "../hooks/useScene";
import { asset, clamp } from "../lib";
import { buildSignatureReveal, paintSignatureReveal, strokeParts, type SignatureReveal } from "./signatureReveal";

export const Signature: FC = () => {
    const ref = useRef<HTMLElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const revealRef = useRef<SignatureReveal | null>(null);
    const drawnRef = useRef(0);

    const paint = useCallback((drawn: number) => {
        const canvas = canvasRef.current;
        const reveal = revealRef.current;
        if (canvas == null || reveal == null) return;
        const ctx = canvas.getContext("2d");
        if (ctx == null) return;
        paintSignatureReveal(ctx, reveal, drawn, strokeParts(drawn));
    }, []);

    const onFrame = useCallback(
        (pin: number, enter: number) => {
            // Starts while the page is still arriving, so the screen is never empty.
            const drawn = clamp((enter - 0.5 + pin) / 1.35);
            drawnRef.current = drawn;
            paint(drawn);
        },
        [paint],
    );
    const reduced = useScene(ref, onFrame);

    useEffect(() => {
        let cancelled = false;
        const canvas = canvasRef.current;
        if (canvas == null) return;
        buildSignatureReveal(asset("images/signature.webp")).then((reveal) => {
            if (cancelled) return;
            revealRef.current = reveal;
            paint(reduced ? 1 : drawnRef.current);
        });
        return () => {
            cancelled = true;
            revealRef.current = null;
        };
    }, [paint, reduced]);

    return (
        <footer className={`signature${reduced ? " is-still" : ""}`} ref={ref}>
            <div className="stage">
                <div className="mark">
                    <canvas ref={canvasRef} width={910} height={830} role="img" aria-label="Signature of Hashem Wannous" />
                </div>
                <p>
                    Hashem Wannous, Damascus <a href="#home">Back to top</a>
                </p>
            </div>
        </footer>
    );
};
