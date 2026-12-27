import { createContext, useContext, useLayoutEffect, useRef, type FC, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useScrollLock } from "../hooks/useScrollLock";
import { useLanguage } from "../i18n/language";

type DetailsDialogProps = {
    /** The control that opened it: the dialog grows out of it and shrinks back into it. */
    from: HTMLElement | null;
    labelledBy: string;
    /** Called once the closing animation has finished; unmount the dialog then. */
    onClosed: () => void;
    children: ReactNode;
};

const CloseContext = createContext<() => void>(() => undefined);

/** A text button that closes the surrounding DetailsDialog with its animation. */
export const DetailsDialogClose: FC = () => {
    const close = useContext(CloseContext);
    const { t } = useLanguage();
    return (
        <button type="button" className="text-button" onClick={close}>
            {t.close}
        </button>
    );
};

/** A modal that animates in from its trigger and out again, locking the page behind it while mounted. */
export const DetailsDialog: FC<DetailsDialogProps> = ({ from, labelledBy, onClosed, children }) => {
    const ref = useRef<HTMLDialogElement>(null);
    const closing = useRef(false);
    useScrollLock(true);

    useLayoutEffect(() => {
        const dialog = ref.current;
        if (dialog == null || dialog.open) return;
        dialog.showModal();
        if (from == null) return;
        // Scaling keeps the centre in place, so the box's centre and untransformed size give its resting corner.
        const box = dialog.getBoundingClientRect();
        const trigger = from.getBoundingClientRect();
        const left = box.left + box.width / 2 - dialog.offsetWidth / 2;
        const top = box.top + box.height / 2 - dialog.offsetHeight / 2;
        const x = trigger.left + trigger.width / 2 - left;
        const y = trigger.top + trigger.height / 2 - top;
        dialog.style.transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    }, [from]);

    const close = () => {
        const dialog = ref.current;
        if (dialog == null || closing.current) return;
        closing.current = true;
        dialog.classList.add("is-closing");
        // Reduced motion switches the animations off, so there may be nothing to wait for.
        Promise.all(dialog.getAnimations().map((animation) => animation.finished))
            .catch(() => undefined)
            .then(() => dialog.close());
    };

    return createPortal(
        <dialog
            ref={ref}
            className="details-dialog"
            aria-labelledby={labelledBy}
            onCancel={(event) => {
                event.preventDefault();
                close();
            }}
            onClose={onClosed}
            onClick={(event) => {
                if (event.target === event.currentTarget) close();
            }}
        >
            <div>
                <CloseContext value={close}>{children}</CloseContext>
            </div>
        </dialog>,
        document.body,
    );
};
