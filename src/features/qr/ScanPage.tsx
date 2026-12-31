import { useState } from "react";

import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Bank, isShopPayer, type ShopPayment } from "@/domain/bank";
import { formatMoney, toNumber } from "@/domain/money";
import { payShop } from "@/domain/qr";
import { Flow, type FlowSlip } from "@/features/flow/Flow";
import { amountText, type Field, type FieldList, leftIn, type NameOf, type Problems } from "@/features/form/fields";
import { ReceiptButton } from "@/features/receipt/ReceiptButton";
import { shopReceipt } from "@/features/receipt/receipts";
import { useTranslation } from "@/i18n/LanguageProvider";
import { classNames } from "@/lib/classNames";
import { DataTable } from "@/ui/DataTable";
import { Empty } from "@/ui/Empty";
import { Icon } from "@/ui/Icon";
import { StackUp } from "@/ui/Layout";
import { Money } from "@/ui/Money";
import { Panel } from "@/ui/Panel";
import { QrCode } from "@/ui/QrCode";
import { SectionSwitch } from "@/ui/SectionSwitch";

import { demoCode, findShop, SHOPS } from "./shops";

import styles from "./ScanPage.module.css";

const AMOUNT: ScanField = { kind: "amount", label: "Amount", name: "amount" };
const SHOP: ScanField = { items: SHOPS, kind: "picks", label: "Shop code", name: "shop" };

const INITIAL = { amount: "", from: "salary", shop: "" };

const SECTIONS = { pay: "Pay a shop", history: "QR history" } as const;

type ScanField = Field<NameOf<Values>>;

type Values = typeof INITIAL;

export function ScanPage() {
  const [section, setSection] = useState<keyof typeof SECTIONS>("pay");

  return <FeaturePage name="Scan to pay">
    <StackUp>
      <SectionSwitch label="Scan to pay" names={SECTIONS} onChange={setSection} value={section} />
      {section === "pay" ? <ShopFlow /> : <ShopHistory />}
    </StackUp>
  </FeaturePage>;
}

const ShopFlow = () => <Flow again="Pay another shop" change={(bank, values, day) => payShop(bank, { amount: toNumber(values.amount), account: values.from, name: nameOf(values) }, day)} check={check} derive={(name, values) => name === "shop" ? { ...values, amount: amountText(findShop(values.shop)?.bill ?? 0) } : values} getAction={({ amount }) => ["Pay LKR {}", formatMoney(toNumber(amount))]} getFields={getFields} getPayee={(_, values) => nameOf(values)} getResult={() => ({ text: "This was a demo payment. No real money moved.", title: "Shop paid" })} getSlip={getSlip} initial={INITIAL} intro="The real app would open your camera here. In this demo, choose a shop and we’ll read its code." needsCode prefix="QR" spends />;

const nameOf = ({ shop }: Values): string => findShop(shop)?.name ?? "";

function check(_: Bank, { amount, shop }: Values): Problems<NameOf<Values>> {
  const bill = findShop(shop)?.bill;
  return { amount: bill && toNumber(amount) !== bill ? ["This bill is for LKR {}.", formatMoney(bill)] : null };
}

const getFields = ({ accounts }: Bank, { shop }: Values): FieldList<NameOf<Values>> => [SHOP, { content: <Viewfinder shop={shop} />, id: "finder", kind: "content" }, AMOUNT, { accounts: accounts.filter(isShopPayer), kind: "accounts", label: "Pay from", name: "from" }];

function Viewfinder({ shop }: { readonly shop: string }) {
  const { t } = useTranslation();

  const name = findShop(shop)?.name;

  return <div className={classNames(styles.finder, name && styles.read)}>
    <div key={shop} className={styles.code}>{name ? <QrCode text={demoCode(`shop=${shop}`)} /> : <Icon name="qr" size={64} />}</div>
    <p>{name ? t("Code read: {}", name) : t("Waiting for a code")}</p>
  </div>;
}

const getSlip = (bank: Bank, values: Values): FlowSlip => ({ amount: toNumber(values.amount), account: values.from, rows: [{ name: "Shop", value: nameOf(values) }, { name: "From", value: accountName(bank, values.from) }, { name: "Left after this", value: leftIn(bank, values.from, values.amount) }], title: "You’re paying" });

function ShopHistory() {
  const { showDay, t, tName } = useTranslation();

  const bank = useBank();

  const cellsOf = (payment: ShopPayment) => [tName(payment.name), tName(accountName(bank, payment.from)), showDay(payment.date), payment.ref, <ReceiptButton key="receipt" aria-label={`${t("View")}, ${t("Receipt for {}", payment.name)}`} receipt={shopReceipt(bank, payment)} size="small">{t("View")}</ReceiptButton>, <Money key="amount" amount={payment.amount} />];

  return <Panel><DataTable columns={[{ name: t("Shop") }, { name: t("Paid from") }, { name: t("Date") }, { name: t("Reference") }, { name: t("Receipt") }, { isNumber: true, name: t("Amount") }]} empty={<Empty title={t("Nothing here yet")}>{t("New items will show up here.")}</Empty>} rows={bank.shopPayments.map((payment) => ({ cells: cellsOf(payment), id: payment.ref }))} /></Panel>;
}
