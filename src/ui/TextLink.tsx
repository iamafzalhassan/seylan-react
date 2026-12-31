import type { ReactNode } from "react";

import { Link } from "@tanstack/react-router";

import { classNames } from "@/lib/classNames";

import styles from "./TextLink.module.css";

interface TextLinkProps {
  readonly isSmall?: boolean;

  readonly to: string;

  readonly children: ReactNode;
}

export const TextLink = ({ isSmall = false, to, children }: TextLinkProps) => <Link className={classNames(styles.link, isSmall && "small")} to={to}>{children}</Link>;
