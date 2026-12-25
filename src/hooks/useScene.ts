import { useEffect, type RefObject } from "react";
import { clamp } from "../lib";
import { useReducedMotion } from "./useReducedMotion";

/**
 * Ties an element to the scroll position. Two CSS variables are kept on it:
 *   --enter  0 when its top reaches the bottom of the screen, 1 when it reaches the top
 *   --pin    0 to 1 while it scrolls past, for scenes with a sticky stage inside
 * Values ease towards the scroll position, so a mouse wheel does not move the scene in steps.
 */
type Scene = {
    element: HTMLElement;
    enter: number;
    pin: number;
    onFrame?: (pin: number, enter: number) => void;
};

const scenes = new Set<Scene>();
let frame = 0;
let last = 0;

const tick = (now: number) => {
    const ease = 1 - Math.exp(-Math.min(now - last, 64) / 90);
    last = now;
    const height = window.innerHeight;
    let moving = false;

    const measured = [...scenes].map((scene) => ({ scene, box: scene.element.getBoundingClientRect() }));
    for (const { scene, box } of measured) {
        const enter = clamp((height - box.top) / height);
        const pin = clamp(-box.top / Math.max(box.height - height, 1));
        const step = (from: number, to: number) => {
            const next = from + (to - from) * ease;
            if (Math.abs(to - next) < 0.0002) return to;
            moving = true;
            return next;
        };
        const nextEnter = scene.enter < 0 ? enter : step(scene.enter, enter);
        const nextPin = scene.pin < 0 ? pin : step(scene.pin, pin);
        if (nextEnter === scene.enter && nextPin === scene.pin) continue;
        scene.enter = nextEnter;
        scene.pin = nextPin;
        scene.element.style.setProperty("--enter", nextEnter.toFixed(4));
        scene.element.style.setProperty("--pin", nextPin.toFixed(4));
        scene.onFrame?.(nextPin, nextEnter);
    }

    frame = moving ? requestAnimationFrame(tick) : 0;
};

const wake = () => {
    if (frame !== 0) return;
    last = performance.now() - 16;
    frame = requestAnimationFrame(tick);
};

export function useScene(ref: RefObject<HTMLElement | null>, onFrame?: Scene["onFrame"]) {
    const reduced = useReducedMotion();

    useEffect(() => {
        const element = ref.current;
        if (element == null || reduced) return;
        const scene: Scene = { element, enter: -1, pin: -1, onFrame };
        scenes.add(scene);
        const remeasure = () => {
            scene.enter = -1;
            scene.pin = -1;
            wake();
        };
        remeasure();
        window.addEventListener("scroll", wake, { passive: true });
        window.addEventListener("resize", remeasure);
        return () => {
            scenes.delete(scene);
            window.removeEventListener("scroll", wake);
            window.removeEventListener("resize", remeasure);
            element.style.removeProperty("--enter");
            element.style.removeProperty("--pin");
        };
    }, [ref, onFrame, reduced]);

    return reduced;
}
