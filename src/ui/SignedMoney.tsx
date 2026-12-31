import { Money } from "./Money";

import styles from "./SignedMoney.module.css";

export const SignedMoney = ({ amount }: { readonly amount: number }) => <span className={amount > 0 ? styles.in : undefined}><Money amount={Math.abs(amount)} prefix={amount > 0 ? "+LKR " : "−LKR "} /></span>;
