import { useEffect, useRef } from "react";

/**
 * Keeps a native <dialog> in step with React state. showModal() gives the focus trap,
 * Escape handling and inert background; focus is handed back by hand because not every
 * engine restores it on close yet.
 */
export function useModalDialog(open: boolean) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const returnFocusRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) {
            return;
        }

        if (open && !dialog.open) {
            returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            dialog.showModal();
            return;
        }

        if (!open && dialog.open) {
            dialog.close();
        }

        if (!open && returnFocusRef.current) {
            if (returnFocusRef.current.isConnected) {
                returnFocusRef.current.focus();
            }
            returnFocusRef.current = null;
        }
    }, [open]);

    return dialogRef;
}
