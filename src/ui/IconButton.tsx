import type { ComponentProps } from "react";

import { classNames } from "@/lib/classNames";

import { Icon, type IconName } from "./Icon";

import styles from "./IconButton.module.css";

interface IconButtonProps extends Omit<ComponentProps<"button">, "aria-label" | "children" | "title" | "type"> {
  readonly label: string;

  readonly icon: IconName;
}

export const IconButton = ({ label, icon, className, ...rest }: IconButtonProps) => <button {...rest} aria-label={label} className={classNames(styles.button, className)} title={label} type="button"><Icon name={icon} /></button>;

export const iconButtonClass = styles.button;
