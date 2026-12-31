import { FeaturePage } from "@/app/FeaturePage";
import type { Bank } from "@/domain/bank";
import { blockCard } from "@/domain/cards";
import { today } from "@/domain/day";
import { Flow } from "@/features/flow/Flow";
import { type FieldList, type NameOf, optionsOf } from "@/features/form/fields";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Intro } from "@/ui/Intro";
import { StackUp } from "@/ui/Layout";
import { TextLink } from "@/ui/TextLink";

import { UnlessBlocked } from "./BlockedCard";

const ADDRESSES = ["My home address", "My branch"] as const;
const REASONS = ["Lost", "Stolen", "Damaged"] as const;

type Values = ReturnType<typeof createValues>;

export function LostPage() {
  const { t } = useTranslation();

  return <FeaturePage name="Lost or stolen card">
    <UnlessBlocked>
      <StackUp>
        <Intro>{t("Not sure it’s gone?")} <TextLink to="/cards/card">{t("Freeze it")}</TextLink> {t("instead, and unfreeze it if it turns up.")}</Intro>
        <Flow change={(bank, { address, reason }, day) => blockCard(bank, { address, reason }, day)} getAction={() => "Block this card"} getFields={getFields} getResult={(_, { hasStrange }) => ({ text: hasStrange ? "For payments you didn’t make, also call 011 2 00 88 88." : "Your replacement has been requested.", title: "Card blocked" })} getRows={strangeRow} initial={createValues()} needsCode prefix="REQ" warning="Blocking can’t be undone. The card stops working straight away." />
      </StackUp>
    </UnlessBlocked>
  </FeaturePage>;
}

const createValues = () => ({ hasStrange: false, address: "My home address", last: today(), reason: "Lost" });

const getFields = (): FieldList<NameOf<Values>> => [{ kind: "segment", label: "What happened?", name: "reason", options: optionsOf(REASONS) }, { kind: "date", label: "When did you last have it?", max: today(), name: "last" }, { hasBlank: false, kind: "select", label: "Send the new card to", name: "address", options: optionsOf(ADDRESSES) }, { kind: "check", label: "I see payments I didn’t make", name: "hasStrange" }];

const strangeRow = (_: Bank, { hasStrange }: Values) => [{ name: "Payments you didn’t make", value: hasStrange ? "Yes, please review" : "None reported" }] as const;
