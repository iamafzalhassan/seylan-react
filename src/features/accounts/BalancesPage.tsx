import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Account } from "@/domain/bank";
import { useTranslation } from "@/i18n/LanguageProvider";
import { BigAmount } from "@/ui/BigAmount";
import { Button } from "@/ui/Button";
import { ButtonLink } from "@/ui/ButtonLink";
import { Icon } from "@/ui/Icon";
import { StackUp } from "@/ui/Layout";
import { List, ListRow } from "@/ui/ListRow";
import { Swatch } from "@/ui/Mesh";
import { Panel } from "@/ui/Panel";
import { useToast } from "@/ui/ToastProvider";

import { AccountCards } from "./AccountCards";

export function BalancesPage() {
  const { t } = useTranslation();

  const bank = useBank();

  const accounts = bank.accounts.filter(({ isLinked }) => !isLinked);

  const openLink = <ButtonLink look="primary" to="/accounts/open">
    <Icon name="plus" size={18} />
    {t("Open an account")}
  </ButtonLink>;

  return <FeaturePage actions={openLink} name="Balances">
    <StackUp>
      <Panel>
        <BigAmount amount={accounts.reduce((sum, { balance }) => sum + balance, 0)} name={t("Total balance")} />
        <AccountCards accounts={accounts} />
      </Panel>
      <Panel>
        <h2>{t("Account details")}</h2>
        <List>{accounts.map((account) => <AccountRow key={account.id} account={account} />)}</List>
      </Panel>
    </StackUp>
  </FeaturePage>;
}

function AccountRow({ account: { mesh, name, number } }: { readonly account: Account }) {
  const { t, tName } = useTranslation();

  const toast = useToast();

  const copy = () => void copyText(number).then((isCopied) => toast(isCopied ? t("Account number copied") : t("Copy it from here: {}", number)));

  return <ListRow detail={number} end={<Button aria-label={t("Copy {} number", name)} onClick={copy} size="small">{t("Copy")}</Button>} picture={<Swatch mesh={mesh} />} title={tName(name)} />;
}

const copyText = (text: string): Promise<boolean> => navigator.clipboard.writeText(text).then(() => true, () => false);
