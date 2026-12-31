import { type ComponentProps, lazy, startTransition, Suspense, useState } from "react";

import { Button } from "@/ui/Button";

import type { Receipt } from "./ReceiptDialog";

const ReceiptDialog = lazy(() => import("./ReceiptDialog").then((module) => ({ default: module.ReceiptDialog })));

interface ReceiptButtonProps extends Pick<ComponentProps<typeof Button>, "aria-label" | "children" | "look" | "size"> {
  readonly receipt: Receipt;
}

export function ReceiptButton({ receipt, ...rest }: ReceiptButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return <>
    <Button {...rest} onClick={() => startTransition(() => setIsOpen(true))} />
    <Suspense>{isOpen && <ReceiptDialog onClose={() => setIsOpen(false)} receipt={receipt} />}</Suspense>
  </>;
}
