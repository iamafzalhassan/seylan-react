import { createContext, type ReactNode, use, useEffect, useRef, useState } from "react";

import styles from "./Toast.module.css";

const VISIBLE_MS = 3600;

const ToastContext = createContext<ShowToast>(() => undefined);

type ShowToast = (message: string) => void;

interface ToastMessage {
  readonly id: number;

  readonly message: string;
}

export function ToastProvider({ children }: { readonly children: ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const show: ShowToast = (message) => setToast((previous) => ({ id: (previous?.id ?? 0) + 1, message }));

  return <ToastContext value={show}>
    {children}
    {toast && <Toast key={toast.id} message={toast.message} onDone={() => setToast(null)} />}
  </ToastContext>;
}

function Toast({ message, onDone }: { readonly message: string; readonly onDone: () => void }) {
  const toastRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    toastRef.current?.showPopover();
    const timer = setTimeout(onDone, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [onDone]);

  return <div ref={toastRef} className={styles.toast} popover="manual" role="status">{message}</div>;
}

export const useToast = (): ShowToast => use(ToastContext);
