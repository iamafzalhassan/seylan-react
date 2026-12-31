import styles from "./Logo.module.css";

export const Logo = () => <>
  <img alt="Seylan" className={`${styles.logo} ${styles.dark}`} height="93" src="/assets/logo.png" width="195" />
  <img alt="Seylan" className={`${styles.logo} ${styles.light}`} height="93" src="/assets/logo-light.png" width="195" />
</>;
