import { useBank } from "@/api/queries";
import { useTranslation } from "@/i18n/LanguageProvider";
import { classNames } from "@/lib/classNames";
import { Mesh } from "@/ui/Mesh";

import styles from "./CardPlastic.module.css";

export function CardPlastic() {
  const { t } = useTranslation();

  const { card, customer } = useBank();

  const { isBlocked, isFrozen, name, number } = card;

  return <Mesh className={classNames(styles.plastic, (isBlocked || isFrozen) && styles.off)} mesh="ember">
    <div className={styles.row}>
      <strong>{name}</strong>
      <span>{isBlocked ? t("Blocked") : isFrozen && t("Frozen")}</span>
    </div>
    <p className={styles.number}>{`•••• •••• •••• ${number}`}</p>
    <div className={styles.row}>
      <span>{customer}</span>
      <span>08/29</span>
    </div>
  </Mesh>;
}
