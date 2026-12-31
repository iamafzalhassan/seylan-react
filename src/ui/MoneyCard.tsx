import type { ReactNode } from "react";

import type { Mesh as MeshName } from "@/domain/bank";

import { MeshCard } from "./MeshCard";
import { Money } from "./Money";

interface MoneyCardProps {
  readonly amount: number;

  readonly detail: string;
  readonly name: string;
  readonly prefix?: string;

  readonly mesh: MeshName;
  readonly note: ReactNode;
}

export const MoneyCard = ({ amount, prefix, ...rest }: MoneyCardProps) => <MeshCard {...rest}><Money amount={amount} prefix={prefix} /></MeshCard>;
