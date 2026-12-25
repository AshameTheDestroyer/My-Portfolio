import { useRef, type FC, type PointerEvent } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

export type FigurinePose = "lead" | "engineer" | "ai" | "unifi" | "freelance" | "about" | "contact";

type FigurineProps = {
    src: string;
    alt: string;
    pose: FigurinePose;
    className?: string;
    loading?: "lazy" | "eager";
};

/** Clay figurine still: idle sway from the feet, pointer lean, no opaque plate. */
export const Figurine: FC<FigurineProps> = ({ src, alt, pose, className, loading = "lazy" }) => {
    const reduced = useReducedMotion();
    const tiltRef = useRef<HTMLDivElement>(null);

    const setTilt = (x: number, y: number) => {
        const node = tiltRef.current;
        if (node == null) return;
        node.style.setProperty("--tilt-x", `${x.toFixed(2)}deg`);
        node.style.setProperty("--tilt-y", `${y.toFixed(2)}deg`);
    };

    const onMove = (event: PointerEvent<HTMLDivElement>) => {
        if (reduced) return;
        const box = event.currentTarget.getBoundingClientRect();
        const px = (event.clientX - box.left) / box.width - 0.5;
        const py = (event.clientY - box.top) / box.height - 0.5;
        setTilt(-py * 5, px * 7);
    };

    return (
        <div
            className={`figurine figurine-${pose}${reduced ? " is-still" : ""}${className ? ` ${className}` : ""}`}
            onPointerMove={onMove}
            onPointerLeave={() => setTilt(0, 0)}
        >
            <div className="figurine-idle" ref={tiltRef}>
                <img src={src} alt={alt} width={864} height={1152} loading={loading} decoding="async" />
            </div>
        </div>
    );
};
