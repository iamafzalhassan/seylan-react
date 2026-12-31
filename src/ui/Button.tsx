import type { ComponentProps } from "react";

import { classNames } from "@/lib/classNames";

import { Loader } from "./Loader";

import styles from "./Button.module.css";

export type ButtonLook = "danger" | "link" | "primary" | "secondary";

export type ButtonSize = "regular" | "small" | "wide";

interface ButtonProps extends ComponentProps<"button"> {
  readonly isBusy?: boolean;

  readonly look?: ButtonLook;

  readonly size?: ButtonSize;
}

export const Button = ({ isBusy = false, look = "secondary", size = "regular", className, children, type = "button", ...rest }: ButtonProps) => <button {...rest} aria-busy={isBusy || undefined} className={classNames(buttonClass(look, size), className)} type={type}>
  {children}
  {isBusy && <Loader />}
</button>;

export const buttonClass = (look: ButtonLook = "secondary", size: ButtonSize = "regular"): string => classNames(styles.button, look !== "secondary" && styles[look], size !== "regular" && styles[size]);
