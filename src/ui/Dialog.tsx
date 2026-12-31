import { type ReactNode, type SyntheticEvent, useId, useLayoutEffect, useRef } from "react";

import { classNames } from "@/lib/classNames";

import styles from "./Dialog.module.css";

interface DialogProps {
  readonly isBusy?: boolean;

  readonly description?: ReactNode;
  readonly title: string;

  readonly onClose: () => void;

  readonly size?: "receipt" | "regular";

  readonly children: ReactNode;
}

export function Dialog({ isBusy = false, description, title, onClose, size = "regular", children }: DialogProps) {
  const titleId = useId();

  const dialogRef = useRef<HTMLDialogElement>(null);

  const cancel = (event: SyntheticEvent) => {
    event.preventDefault();
    if (!isBusy) onClose();
  };

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return <dialog ref={dialogRef} aria-labelledby={titleId} className={classNames(styles.dialog, size === "receipt" && styles.receipt)} inert={isBusy} onCancel={cancel}>
    <h2 id={titleId}>{title}</h2>
    {description && <p className={styles.description}>{description}</p>}
    <div className={classNames("stack", styles.body)}>{children}</div>
  </dialog>;
}
