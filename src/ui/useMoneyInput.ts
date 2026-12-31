import { type ChangeEvent, type RefObject, useEffect, useRef } from "react";

import { formatTyping } from "@/domain/money";

interface MoneyInput<Box extends HTMLElement> {
  readonly boxRef: RefObject<Box | null>;
  readonly change: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function useMoneyInput<Box extends HTMLElement>(onChange: (value: string) => void): MoneyInput<Box> {
  const boxRef = useRef<Box>(null);

  const change = ({ currentTarget }: ChangeEvent<HTMLInputElement>) => {
    const { caret, text } = formatTyping(currentTarget.value, currentTarget.selectionStart ?? currentTarget.value.length);
    currentTarget.value = text;
    currentTarget.setSelectionRange(caret, caret);
    onChange(text);
  };

  useEffect(() => {
    const box = boxRef.current;
    box?.addEventListener("beforeinput", stepOverComma);
    return () => box?.removeEventListener("beforeinput", stepOverComma);
  }, []);

  return { boxRef, change };
}

function stepOverComma(event: InputEvent): void {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.selectionStart === null || input.selectionStart !== input.selectionEnd) return;
  const caret = input.selectionStart;
  if (event.inputType === "deleteContentBackward" && input.value[caret - 1] === ",") input.setSelectionRange(caret - 1, caret - 1);
  if (event.inputType === "deleteContentForward" && input.value[caret] === ",") input.setSelectionRange(caret + 1, caret + 1);
}
