import { useEffect, useRef, useState, type FC } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import type { ClayStageHandle } from "../scene/mountClayStage";

const LOOK_LIMIT = 12;
const DRAG_LIMIT = 80;
const FIGURE_ALT =
    "Clay figurine of Hashem Wannous holding a laptop, with a backpack, a MATH book, and a paint palette.";

function detectWebGL() {
    try {
        const probe = document.createElement("canvas");
        return Boolean(
            probe.getContext("webgl2") ?? probe.getContext("webgl")
        );
    } catch {
        return false;
    }
}

export const PersonaStage: FC = () => {
    const reduced = useReducedMotion();
    const stageRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const clayRef = useRef<ClayStageHandle | null>(null);
    const [paused, setPaused] = useState(false);
    const [inView, setInView] = useState(true);
    const [entered, setEntered] = useState(reduced);
    const [webglOk, setWebglOk] = useState(false);
    const [modelReady, setModelReady] = useState(false);
    const dragYaw = useRef(0);
    const look = useRef({ x: 0, y: 0 });
    const dragging = useRef(false);
    const dragStart = useRef({ x: 0, yaw: 0 });
    const frame = useRef(0);
    const showModel = !reduced && webglOk;

    useEffect(() => {
        setWebglOk(detectWebGL());
    }, []);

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
        if (!showModel) {
            setModelReady(false);
            return;
        }
        const canvas = canvasRef.current;
        if (canvas == null) return;

        let cancelled = false;
        let handle: ClayStageHandle | null = null;

        const onLost = (event: Event) => {
            event.preventDefault();
            setWebglOk(false);
            setModelReady(false);
        };
        canvas.addEventListener("webglcontextlost", onLost);

        void import("../scene/mountClayStage")
            .then((module) => module.mountClayStage(canvas))
            .then((mounted) => {
                if (cancelled) {
                    mounted.dispose();
                    return;
                }
                handle = mounted;
                clayRef.current = handle;
                setModelReady(true);
            })
            .catch(() => {
                if (!cancelled) {
                    setWebglOk(false);
                    setModelReady(false);
                }
            });

        return () => {
            cancelled = true;
            canvas.removeEventListener("webglcontextlost", onLost);
            handle?.dispose();
            clayRef.current = null;
            setModelReady(false);
        };
    }, [showModel]);

    useEffect(() => {
        if (reduced || !modelReady) return;

        const tick = (time: number) => {
            const idle =
                paused || !inView || dragging.current
                    ? 0
                    : Math.sin(time / 1400) * 1.6;
            const yaw = -10 + dragYaw.current + look.current.x + idle;
            const pitch = 4 + look.current.y;
            const clay = clayRef.current;
            if (clay != null) {
                clay.setOrientation(yaw, pitch);
                clay.tick(time, idle !== 0);
            }
            frame.current = requestAnimationFrame(tick);
        };

        frame.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame.current);
    }, [reduced, paused, inView, modelReady]);

    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (reduced || !modelReady) return;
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
        if (reduced || !modelReady) return;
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
                    reduced || !showModel ? " is-still" : ""
                }`}
                onPointerMove={onPointerMove}
                onPointerDown={onPointerDown}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onPointerLeave={onPointerLeave}
            >
                {showModel && (
                    <canvas
                        ref={canvasRef}
                        className={`persona-canvas${modelReady ? " is-ready" : ""}`}
                        role="img"
                        aria-label={FIGURE_ALT}
                    />
                )}
                <img
                    className={`persona-photo${showModel && modelReady ? " is-hidden" : ""}`}
                    src="/artifacts/persona-figurine.jpg"
                    alt={FIGURE_ALT}
                    width={768}
                    height={1024}
                />
                <div className="persona-shadow" aria-hidden="true" />
            </div>
            {!reduced && showModel && (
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
