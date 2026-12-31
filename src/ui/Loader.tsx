import styles from "./Loader.module.css";

const OPACITIES = [0.18, 0.18, 0.18, 0.18, 0.28, 0.38, 0.48, 0.58] as const;

const STRONGEST = 0.58;

export const Loader = () => <svg aria-hidden="true" className={styles.loader} viewBox="-10 -10 20 20">{OPACITIES.map((opacity, i) => <rect key={i} fillOpacity={opacity / STRONGEST} height="6.7" rx="1" transform={`rotate(${i * 45})`} width="2" x="-1" y="-10" />)}</svg>;
