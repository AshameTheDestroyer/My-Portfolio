import { useEffect, useRef, useState, type FC } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

const LOOK_LIMIT = 12;
const DRAG_LIMIT = 80;

export const PersonaStage: FC = () => {
    const reduced = useReducedMotion();
    const stageRef = useRef<HTMLDivElement>(null);
    const figureRef = useRef<HTMLDivElement>(null);
    const [paused, setPaused] = useState(false);
    const [inView, setInView] = useState(true);
    const [entered, setEntered] = useState(reduced);
    const dragYaw = useRef(0);
    const look = useRef({ x: 0, y: 0 });
    const dragging = useRef(false);
    const dragStart = useRef({ x: 0, yaw: 0 });
    const frame = useRef(0);

    useEffect(() => {
        if (reduced || entered) return;
        const id = requestAnimationFrame(() => setEntered(true));
        return () => cancelAnimationFrame(id);
    }, [reduced, entered]);

    useEffect(() => {
        const node = stageRef.current;
        if (node == null) return;
        const observer = new IntersectionObserver(
            ([entry]) => setInView(entry.isIntersecting),
            { threshold: 0.2 }
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const figure = figureRef.current;
        if (figure == null) return;

        const apply = (idle: number) => {
            const yaw = dragYaw.current + look.current.x + idle;
            const pitch = look.current.y;
            figure.style.transform = `rotateX(${pitch}deg) rotateY(${yaw}deg)`;
        };

        if (reduced) {
            figure.style.transform = "none";
            return;
        }

        const tick = (time: number) => {
            const idle =
                paused || !inView || dragging.current
                    ? 0
                    : Math.sin(time / 1400) * 1.6;
            apply(idle);
            frame.current = requestAnimationFrame(tick);
        };

        frame.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame.current);
    }, [reduced, paused, inView]);

    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (reduced) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const nx = (event.clientX - bounds.left) / bounds.width - 0.5;
        const ny = (event.clientY - bounds.top) / bounds.height - 0.5;
        look.current = {
            x: Math.max(-LOOK_LIMIT, Math.min(LOOK_LIMIT, nx * LOOK_LIMIT * 2)),
            y: Math.max(-LOOK_LIMIT, Math.min(LOOK_LIMIT, -ny * LOOK_LIMIT * 2)),
        };

        if (!dragging.current) return;
        const delta = event.clientX - dragStart.current.x;
        dragYaw.current = Math.max(
            -DRAG_LIMIT,
            Math.min(DRAG_LIMIT, dragStart.current.yaw + delta * 0.35)
        );
    };

    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (reduced) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        dragging.current = true;
        dragStart.current = { x: event.clientX, yaw: dragYaw.current };
        event.currentTarget.setPointerCapture(event.pointerId);
    };

    const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
        dragging.current = false;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    };

    const onPointerLeave = () => {
        look.current = { x: 0, y: 0 };
    };

    return (
        <div className="persona-stage" ref={stageRef}>
            <a className="skip-figure" href="#after-figure">
                Skip figure
            </a>
            <div
                className={`persona-scene${entered ? " is-entered" : ""}${
                    reduced ? " is-still" : ""
                }`}
                onPointerMove={onPointerMove}
                onPointerDown={onPointerDown}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onPointerLeave={onPointerLeave}
            >
                <div className="persona-figure" ref={figureRef}>
                    <img
                        src="/artifacts/persona-figurine.jpg"
                        alt="Clay figurine of Hashem Wannous holding a laptop, with a backpack, a MATH book, and a paint palette."
                        width={768}
                        height={1024}
                    />
                </div>
                <div className="persona-shadow" aria-hidden="true" />
            </div>
            {!reduced && (
                <button
                    type="button"
                    className="figure-pause"
                    onClick={() => setPaused((value) => !value)}
                >
                    {paused ? "Play figure motion" : "Pause figure motion"}
                </button>
            )}
            <div id="after-figure" tabIndex={-1} />
        </div>
    );
};
