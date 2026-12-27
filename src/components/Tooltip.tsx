import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState, type FC, type ReactElement } from "react";
import { createPortal } from "react-dom";

type TooltipProps = {
    content: string;
    /** One focusable element: a button or a link. */
    children: ReactElement<{ "aria-describedby"?: string }>;
};

const GAP = 8;
const EDGE = 8;
const HOVER_DELAY = 120;
/* Long enough to move the pointer from the trigger onto the tooltip without it closing */
const LEAVE_DELAY = 140;

/** Names an icon-only control on hover and keyboard focus. Escape dismisses it. */
export const Tooltip: FC<TooltipProps> = ({ content, children }) => {
    const id = useId();
    const anchor = useRef<HTMLElement | null>(null);
    const bubble = useRef<HTMLDivElement>(null);
    const timer = useRef<number | undefined>(undefined);
    const [open, setOpen] = useState(false);

    const later = (next: boolean, delay: number) => {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setOpen(next), delay);
    };
    const show = (element: HTMLElement, delay: number) => {
        anchor.current = element;
        later(true, delay);
    };

    useEffect(() => () => window.clearTimeout(timer.current), []);

    useLayoutEffect(() => {
        const node = bubble.current;
        if (!open || node == null) return;

        const place = () => {
            const target = anchor.current?.getBoundingClientRect();
            if (target == null) return;
            const { width, height } = node.getBoundingClientRect();
            const viewport = document.documentElement.clientWidth;
            const above = target.top - GAP - height >= EDGE;
            const centre = target.left + target.width / 2;
            const left = Math.min(Math.max(centre - width / 2, EDGE), viewport - EDGE - width);
            node.style.left = `${left}px`;
            node.style.top = `${above ? target.top - GAP - height : target.bottom + GAP}px`;
            node.style.setProperty("--arrow", `${centre - left}px`);
            node.dataset.side = above ? "top" : "bottom";
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };

        place();
        window.addEventListener("scroll", place, { passive: true, capture: true });
        window.addEventListener("resize", place);
        document.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("scroll", place, { capture: true });
            window.removeEventListener("resize", place);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const triggerOf = (wrapper: HTMLElement) => wrapper.firstElementChild as HTMLElement;

    return (
        <>
            <span
                className="tooltip-trigger"
                onPointerEnter={(event) => event.pointerType === "mouse" && show(triggerOf(event.currentTarget), HOVER_DELAY)}
                onPointerLeave={() => later(false, LEAVE_DELAY)}
                onFocus={(event) => event.target.matches(":focus-visible") && show(triggerOf(event.currentTarget), 0)}
                onBlur={() => later(false, 0)}
                onClick={() => later(false, 0)}
            >
                {cloneElement(children, { "aria-describedby": id })}
            </span>
            {createPortal(
                <div
                    id={id}
                    ref={bubble}
                    role="tooltip"
                    className="tooltip"
                    hidden={!open}
                    onPointerEnter={() => window.clearTimeout(timer.current)}
                    onPointerLeave={() => later(false, LEAVE_DELAY)}
                >
                    {content}
                </div>,
                document.body,
            )}
        </>
    );
};
