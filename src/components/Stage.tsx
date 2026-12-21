import { Canvas, useFrame } from "@react-three/fiber";
import { Bounds, ContactShadows, useGLTF } from "@react-three/drei";
import {
    Suspense,
    useEffect,
    useMemo,
    useRef,
    useState,
    type FC,
    type KeyboardEvent,
    type PointerEvent,
} from "react";
import type { Group } from "three";
import { MathUtils } from "three";

const MODEL_URL = "/models/hashem-figurine.glb";
const STILL_URL = "/artifacts/figurine-still.png";
const PHOTO_URL = "/artifacts/persona-figurine.jpg";
const ALT =
    "Clay figurine of Hashem Wannous holding a laptop, with a backpack, a math book, and a paint palette.";
const PHOTO_ALT =
    "Hashem Wannous as a clay figurine holding a laptop, with a backpack, a math book, and a paint palette.";

function webglAvailable() {
    try {
        const canvas = document.createElement("canvas");
        return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
    } catch {
        return false;
    }
}

const Figurine: FC<{
    paused: boolean;
    pointer: { x: number; y: number; active: boolean };
    drag: number;
    onReady: () => void;
}> = ({ paused, pointer, drag, onReady }) => {
    const group = useRef<Group>(null);
    const { scene } = useGLTF(MODEL_URL);
    const cloned = useMemo(() => scene.clone(true), [scene]);

    useEffect(() => {
        onReady();
    }, [onReady]);

    useFrame((state) => {
        if (!group.current) return;
        const t = state.clock.elapsedTime;
        const idle = paused ? 0 : Math.sin(t * 0.7) * 0.012;
        const look = pointer.active && !paused ? pointer.x * 0.18 : 0;
        const targetY = MathUtils.clamp(drag + look, -0.7, 0.7);
        const targetX = pointer.active && !paused ? pointer.y * 0.08 : 0;
        group.current.rotation.y = MathUtils.lerp(group.current.rotation.y, targetY, 0.08);
        group.current.rotation.x = MathUtils.lerp(group.current.rotation.x, targetX, 0.08);
        group.current.position.y = idle;
    });

    return (
        <group ref={group} position={[0.05, 0, 0]} scale={1}>
            <primitive object={cloned} />
        </group>
    );
};

export const Stage: FC = () => {
    const [failed, setFailed] = useState(() => typeof window !== "undefined" && !webglAvailable());
    const [stillFailed, setStillFailed] = useState(false);
    const [ready, setReady] = useState(false);
    const [paused, setPaused] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(
        () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    const [pointer, setPointer] = useState({ x: 0, y: 0, active: false });
    const [drag, setDrag] = useState(0);
    const dragStart = useRef<{ x: number; yaw: number } | null>(null);

    useEffect(() => {
        const media = window.matchMedia("(prefers-reduced-motion: reduce)");
        const sync = () => setReducedMotion(media.matches);
        sync();
        media.addEventListener("change", sync);
        return () => media.removeEventListener("change", sync);
    }, []);

    const showStill = reducedMotion || failed;
    const showPhoto = failed && stillFailed;

    const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (reducedMotion || failed) return;
        dragStart.current = { x: event.clientX, yaw: drag };
        event.currentTarget.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (!dragStart.current) return;
        const delta = (event.clientX - dragStart.current.x) / 180;
        setDrag(MathUtils.clamp(dragStart.current.yaw + delta, -0.7, 0.7));
    };

    const onPointerUp = () => {
        dragStart.current = null;
    };

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (reducedMotion || failed) return;
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            setDrag((value) => MathUtils.clamp(value - 0.12, -0.7, 0.7));
        }
        if (event.key === "ArrowRight") {
            event.preventDefault();
            setDrag((value) => MathUtils.clamp(value + 0.12, -0.7, 0.7));
        }
    };

    return (
        <div className="stage-shell">
            <a className="skip-figure" href="#about">
                Skip the figure
            </a>
            {showPhoto ? (
                <img className="stage-fallback" src={PHOTO_URL} alt={PHOTO_ALT} width={768} height={1024} />
            ) : showStill ? (
                <img
                    className="stage-fallback"
                    src={STILL_URL}
                    alt={ALT}
                    width={1000}
                    height={1300}
                    onError={() => setStillFailed(true)}
                />
            ) : (
                <div
                    className="stage-canvas-wrap"
                    tabIndex={0}
                    role="img"
                    aria-label={ALT}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                    onKeyDown={onKeyDown}
                >
                    <Canvas
                        className="stage-canvas"
                        camera={{ position: [0.42, 0.42, 4.15], fov: 32 }}
                        gl={{ antialias: true, alpha: true }}
                        onCreated={() => setReady(true)}
                        onPointerMove={(event) => {
                            if (dragStart.current) return;
                            const rect = event.currentTarget.getBoundingClientRect();
                            const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
                            const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
                            setPointer({ x, y, active: true });
                        }}
                        onPointerLeave={() => setPointer((current) => ({ ...current, active: false }))}
                    >
                        <color attach="background" args={["#e7d3b0"]} />
                        <ambientLight intensity={0.62} />
                        <directionalLight position={[-2.4, 3.2, 2.2]} intensity={1.45} color="#ffe6c4" />
                        <directionalLight position={[2.2, 1.4, 1.2]} intensity={0.38} color="#fff6ea" />
                        <Suspense fallback={null}>
                            <Bounds fit clip margin={1.12}>
                                <Figurine paused={paused} pointer={pointer} drag={drag} onReady={() => setReady(true)} />
                            </Bounds>
                            <ContactShadows position={[0.2, 0.01, 0]} opacity={0.38} scale={8} blur={2.4} far={3} />
                        </Suspense>
                    </Canvas>
                </div>
            )}
            {!ready && !showStill && !showPhoto && (
                <img
                    className="stage-fallback"
                    src={STILL_URL}
                    alt={ALT}
                    width={1000}
                    height={1300}
                    style={{ position: "absolute", inset: 0 }}
                    onError={() => setFailed(true)}
                />
            )}
            <div className="stage-note">
                <p className="caption">
                    {reducedMotion || failed
                        ? "Still render of the clay figurine."
                        : "Clay figurine, modeled from the studio photograph. Drag or use arrow keys to turn it."}
                </p>
                {!showStill && !showPhoto && !reducedMotion && (
                    <button type="button" className="pause-btn" onClick={() => setPaused((value) => !value)}>
                        {paused ? "Play figure motion" : "Pause figure motion"}
                    </button>
                )}
            </div>
        </div>
    );
};

useGLTF.preload(MODEL_URL);
