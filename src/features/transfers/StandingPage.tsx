import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Order } from "@/domain/bank";
import { stopOrder, toggleOrder } from "@/domain/orders";
import { ActionButton } from "@/features/actions/ActionButton";
import { InstantButton } from "@/features/actions/InstantButton";
import { useTranslation } from "@/i18n/LanguageProvider";
import { ButtonLink } from "@/ui/ButtonLink";
import { Chip } from "@/ui/Chip";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { Icon } from "@/ui/Icon";
import { Actions, StackUp } from "@/ui/Layout";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";

import { PayeeCell } from "./TransferRows";

const SECTIONS = { orders: "Your orders", runs: "Payment history" } as const;

interface OrderProps {
  readonly order: Order;
}

export function StandingPage() {
  const { t } = useTranslation();

  const [section, setSection] = useState<keyof typeof SECTIONS>("orders");

  const newLink = <ButtonLink look="primary" to="/transfers/new-standing">
    <Icon name="plus" size={18} />
    {t("New standing order")}
  </ButtonLink>;

  return <FeaturePage actions={newLink} name="Standing orders">
    <StackUp>
      <SectionSwitch label="Standing orders" names={SECTIONS} onChange={setSection} value={section} />
      <Panel>{section === "orders" ? <OrderTable /> : <RunTable />}</Panel>
    </StackUp>
  </FeaturePage>;
}

function OrderTable() {
  const { t, tName } = useTranslation();

  const bank = useBank();

  const cellsOf = (order: Order) => [<PayeeCell key="to" bank={order.bank} name={order.name} note={order.note} number={order.number} />, tName(accountName(bank, order.from)), tName(order.every), <NextCell key="next" order={order} />, <OrderButtons key="buttons" order={order} />, <Money key="amount" amount={order.amount} />];

  return <DataTable columns={[{ name: t("Pay to") }, { name: t("From") }, { name: t("How often") }, { name: t("Next payment") }, { name: t("Status") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("No standing orders")}>{t("Set one up for rent, savings or anything you pay regularly.")}</Empty>} rows={bank.orders.map((order) => ({ cells: cellsOf(order), id: order.id }))} />;
}

function NextCell({ order: { end, next, status } }: OrderProps) {
  const { showDay, t } = useTranslation();

  return <>
    {status === "Active" ? showDay(next) : t("On hold")}
    {end && <p className="small muted">{t("Last one {}", showDay(end))}</p>}
  </>;
}

function OrderButtons({ order: { id, name, status } }: OrderProps) {
  const { t } = useTranslation();

  const isActive = status === "Active";

  return <Actions>
    <InstantButton change={(bank) => toggleOrder(bank, id)} message={isActive ? "Standing order paused" : "Standing order resumed"} size="small">{t(isActive ? "Pause" : "Resume")}</InstantButton>
    <ActionButton change={(bank) => stopOrder(bank, id)} look="danger" message="Standing order stopped" question={{ action: "Stop standing order", text: "This ends the standing order for good. To take a break, pause it instead.", title: ["Stop paying {}?", name] }} size="small">{t("Stop")}</ActionButton>
  </Actions>;
}

function RunTable() {
  const { showDay, t, tName } = useTranslation();

  const bank = useBank();

  return <DataTable columns={[{ name: t("Paid to") }, { name: t("From") }, { name: t("Date") }, { name: t("Status") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("Nothing here yet")}>{t("New items will show up here.")}</Empty>} rows={bank.orderRuns.map(({ amount, date, from, name, status }, i) => ({ cells: [tName(name), tName(accountName(bank, from)), showDay(date), <Chip key="status">{tName(status)}</Chip>, <Money key="amount" amount={amount} />], id: String(i) }))} />;
}
