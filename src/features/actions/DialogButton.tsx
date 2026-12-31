import { type ComponentProps, type ReactNode, useState } from "react";

import { Button } from "@/ui/Button";

interface DialogButtonProps extends Omit<ComponentProps<typeof Button>, "onClick" | "type"> {
  readonly renderDialog: (close: () => void) => ReactNode;
}

export function DialogButton({ renderDialog, ...rest }: DialogButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return <>
    <Button {...rest} onClick={() => setIsOpen(true)} />
    {isOpen && renderDialog(() => setIsOpen(false))}
  </>;
}
