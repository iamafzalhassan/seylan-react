import type { ComponentProps, ReactNode } from "react";

import styles from "./PickList.module.css";

interface PickProps extends Omit<ComponentProps<"input">, "children" | "title" | "type"> {
  readonly isWrapped?: boolean;

  readonly detail?: ReactNode;
  readonly picture?: ReactNode;
  readonly title: ReactNode;
}

interface PickBoxProps extends PickProps {
  readonly type: "checkbox" | "radio";
}

export const PickList = ({ children }: { readonly children: ReactNode }) => <div className={styles.picks}>{children}</div>;

export const Pick = (props: PickProps) => <PickBox {...props} type="radio" />;

export const CheckPick = (props: PickProps) => <PickBox {...props} type="checkbox" />;

const PickBox = ({ isWrapped = false, detail, picture, title, ...rest }: PickBoxProps) => <label className={styles.pick}>
  <input {...rest} />
  {picture}
  <div>
    <p className={isWrapped ? undefined : "truncate"}>{title}</p>
    {detail && <p className={isWrapped ? "small muted" : "small muted truncate"}>{detail}</p>}
  </div>
</label>;
