import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import "./TradeDialog.css";

interface TradeDialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  preventClose?: boolean;
}

export default function TradeDialog({
  title,
  onClose,
  children,
  preventClose = false,
}: TradeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="trade-dialog"
      aria-labelledby="trade-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!preventClose) {
          onClose();
        }
      }}
    >
      <h2 id="trade-dialog-title">{title}</h2>

      {children}
    </dialog>
  );
}
