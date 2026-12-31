import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Transfer } from "@/domain/bank";
import { formatMoney } from "@/domain/money";
import { cancelTransfer } from "@/domain/orders";
import { ActionButton } from "@/features/actions/ActionButton";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Chip } from "@/ui/Chip";
import { Empty } from "@/ui/Empty";
import { StackUp } from "@/ui/Layout";
import { Panel } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";
import { TextLink } from "@/ui/TextLink";

import { ScheduledTable } from "./TransferRows";

const SECTIONS = { upcoming: "Upcoming", past: "Cancelled" } as const;

export function ScheduledPage() {
  const [section, setSection] = useState<keyof typeof SECTIONS>("upcoming");

  return <FeaturePage name="Scheduled transfers">
    <StackUp>
      <SectionSwitch label="Scheduled transfers" names={SECTIONS} onChange={setSection} value={section} />
      <Panel>{section === "upcoming" ? <UpcomingTable /> : <CancelledTable />}</Panel>
    </StackUp>
  </FeaturePage>;
}

function UpcomingTable() {
  const { t } = useTranslation();

  const { transfers } = useBank();

  const empty = <Empty title={t("Nothing scheduled")}>{t("Choose “On a later date” when you")} <TextLink to="/transfers/send">{t("send money")}</TextLink>.</Empty>;

  return <ScheduledTable empty={empty} renderStatus={(transfer) => <CancelButton transfer={transfer} />} transfers={transfers.filter(({ status }) => status === "Scheduled")} />;
}

function CancelButton({ transfer: { amount, ref, to } }: { readonly transfer: Transfer }) {
  const { t } = useTranslation();

  return <ActionButton change={(bank) => cancelTransfer(bank, ref)} message="Transfer cancelled" question={{ action: "Cancel transfer", text: ["LKR {} to {} won’t be sent.", formatMoney(amount), to], title: "Cancel this transfer?" }} size="small">{t("Cancel transfer")}</ActionButton>;
}

function CancelledTable() {
  const { t, tName } = useTranslation();

  const { transfers } = useBank();

  return <ScheduledTable empty={<Empty title={t("No cancelled transfers")}>{t("Transfers you cancel will show up here.")}</Empty>} renderStatus={({ status }) => <Chip isWaiting>{tName(status)}</Chip>} transfers={transfers.filter(({ status }) => status === "Cancelled")} />;
}
