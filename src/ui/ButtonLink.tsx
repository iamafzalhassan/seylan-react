import type { ReactNode } from "react";

import { Link } from "@tanstack/react-router";

import { buttonClass, type ButtonLook, type ButtonSize } from "./Button";

interface ButtonLinkProps {
  readonly label?: string;
  readonly to: string;

  readonly look?: ButtonLook;
  readonly search?: Readonly<Record<string, string>>;
  readonly size?: ButtonSize;

  readonly children: ReactNode;
}

export const ButtonLink = ({ label, to, look = "secondary", search = {}, size = "regular", children }: ButtonLinkProps) => <Link aria-label={label} className={buttonClass(look, size)} search={search} to={to}>{children}</Link>;
