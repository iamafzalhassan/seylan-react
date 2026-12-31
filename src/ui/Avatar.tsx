import { initialsOf } from "@/domain/money";
import { classNames } from "@/lib/classNames";

import { Icon, type IconName } from "./Icon";

import styles from "./Avatar.module.css";

interface AvatarProps {
  readonly isLarge?: boolean;
  readonly isSolid?: boolean;

  readonly name: string;
}

export const Avatar = ({ isLarge = false, isSolid = false, name }: AvatarProps) => <span aria-hidden="true" className={classNames(styles.avatar, isLarge && styles.large, isSolid && styles.solid)}>{initialsOf(name)}</span>;

export const IconAvatar = ({ icon, size = 19 }: { readonly icon: IconName; readonly size?: number }) => <span className={styles.avatar}><Icon name={icon} size={size} /></span>;
