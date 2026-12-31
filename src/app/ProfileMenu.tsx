import { useEffect, useRef, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { useBankApi } from "@/api/BankApiContext";
import { useBank } from "@/api/queries";
import { useTranslation } from "@/i18n/LanguageProvider";
import { classNames } from "@/lib/classNames";
import { Avatar } from "@/ui/Avatar";

import { LanguageChoices, languageRowClass } from "./LanguageMenu";
import { PATHS } from "./menu";

import styles from "./ProfileMenu.module.css";

export function ProfileMenu() {
  const api = useBankApi();
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const menuRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);

  const { customer } = useBank();

  const close = () => setIsOpen(false);

  const signOut = () => {
    api.signOut();
    void queryClient.invalidateQueries();
    close();
  };

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: MouseEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("click", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("click", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return <div ref={menuRef} className={styles.profile}>
    <button aria-expanded={isOpen} aria-label={t("Your account menu")} onClick={() => setIsOpen(!isOpen)} type="button"><Avatar isSolid name={customer} /></button>
    <div className={styles.menu} hidden={!isOpen}>
      <div>
        <strong>{customer}</strong>
        <p className="small muted">
          {t("Last sign-in today at {}", "08:30")}
          <br />
          {t("Password expires in {} days", 120)}
        </p>
      </div>
      <Link onClick={close} to={PATHS.profile}>{t("Your profile")}</Link>
      <Link onClick={close} to={PATHS.password}>{t("Change password")}</Link>
      <div className={classNames(styles.languages, languageRowClass)}><LanguageChoices onChoose={close} /></div>
      <Link onClick={signOut} to="/">{t("Sign out")}</Link>
    </div>
  </div>;
}
