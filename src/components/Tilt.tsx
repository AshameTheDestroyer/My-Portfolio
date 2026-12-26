import { useRef, type FC, type PointerEvent, type ReactNode } from "react";
import { useMediaQuery } from "../hooks/useMediaQuery";

type TiltProps = {
    className?: string;
    /** A light that follows the pointer. Only for opaque, rectangular pictures. */
    glare?: boolean;
    children: ReactNode;
};

/** Leans its content towards the mouse in 3D. Touch screens and reduced motion get a still picture. */
export const Tilt: FC<TiltProps> = ({ className, glare = false, children }) => {
    const ref = useRef<HTMLDivElement>(null);
    const frame = useRef(0);
    const enabled = useMediaQuery("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");

    const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (!enabled || event.pointerType !== "mouse") return;
        const element = ref.current;
        if (element == null) return;
        const box = element.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width;
        const y = (event.clientY - box.top) / box.height;
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => {
            element.classList.add("is-tilting");
            element.style.setProperty("--tilt-x", (x - 0.5).toFixed(3));
            element.style.setProperty("--tilt-y", (y - 0.5).toFixed(3));
            element.style.setProperty("--glare-x", `${(x * 100).toFixed(1)}%`);
            element.style.setProperty("--glare-y", `${(y * 100).toFixed(1)}%`);
        });
    };

    const onPointerLeave = () => {
        const element = ref.current;
        if (element == null) return;
        cancelAnimationFrame(frame.current);
        element.classList.remove("is-tilting");
        element.style.setProperty("--tilt-x", "0");
        element.style.setProperty("--tilt-y", "0");
    };

    return (
        <div
            ref={ref}
            className={`tilt${className ? ` ${className}` : ""}`}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
        >
            {children}
            {glare && enabled && <span className="tilt-glare" aria-hidden="true" />}
        </div>
    );
};
