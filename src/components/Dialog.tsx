import { ReactNode, useEffect, useRef } from 'react';

interface DialogProps {
  open: boolean;
  label: string;
  /** Called on Escape and on a click outside. */
  onClose: () => void;
  children: ReactNode;
}

export const Dialog = ({ open, label, onClose, children }: DialogProps) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) {
      dialog?.showModal();
      // The browser would focus the first button, so Enter would not do the main thing.
      dialog?.querySelector<HTMLElement>('.primary')?.focus();
    }
    if (!open && dialog?.open) dialog?.close();
  }, [open]);
  return (
    <dialog ref={ref} aria-label={label} onClose={onClose} onClick={event => event.target === ref.current && onClose()}>
      <div className="dialog-body">{children}</div>
    </dialog>
  );
};
