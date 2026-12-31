import { FeaturePage } from "@/app/FeaturePage";
import { accountName, type Bank } from "@/domain/bank";
import { addRequest } from "@/domain/requests";
import { Flow } from "@/features/flow/Flow";
import { type Field, type FieldList, type NameOf, optionsOf, type PickItem } from "@/features/form/fields";

const LETTERS: readonly PickItem[] = [{ detail: "Often asked for by embassies", icon: "bill", id: "balance", name: "Balance confirmation" }, { detail: "Interest earned and tax taken", icon: "coins", id: "tax", name: "Tax certificate" }, { detail: "Shows that you hold the account", icon: "bank", id: "account", name: "Account confirmation" }];

const KIND: LetterField = { items: LETTERS, kind: "picks", label: "What do you need?", name: "kind" };
const LANGUAGE: LetterField = { kind: "segment", label: "Language", name: "language", options: optionsOf(["English", "Sinhala", "Tamil"]) };
const TO: LetterField = { isWide: true, kind: "text", label: "Address it to", missing: "Enter who the letter is for.", name: "to", placeholder: "For example, the visa section of an embassy" };
const WAY: LetterField = { kind: "segment", label: "How would you like to get it?", name: "way", options: optionsOf(["Email", "Collect at branch"]) };
const YEAR: LetterField = { hasBlank: false, isWide: true, kind: "select", label: "Tax year", name: "year", options: optionsOf(["2025/26", "2024/25", "2023/24"]) };

const INITIAL = { account: "salary", kind: "balance", language: "English", to: "", way: "Email", year: "2025/26" };

type LetterField = Field<NameOf<Values>>;

type Values = typeof INITIAL;

export const LettersPage = () => <FeaturePage name="Letters and certificates"><Flow again="Request another" change={request} getAction={() => "Request letter"} getFields={getFields} getResult={() => ({ text: "You can follow it under Your requests. This demo doesn’t create a letter.", title: "Letter requested" })} initial={INITIAL} intro="Ask for a signed letter from the bank. You’d collect it from your branch or get it by email." needsCode prefix="REQ" /></FeaturePage>;

const request = (bank: Bank, { account, kind }: Values, day: string): Bank => addRequest(bank, { detail: accountName(bank, account), type: LETTERS.find(({ id }) => id === kind)?.name ?? "" }, day);

const getFields = ({ accounts }: Bank, { kind }: Values): FieldList<NameOf<Values>> => [KIND, { accounts: accounts.filter(({ isLinked }) => !isLinked), kind: "accounts", label: "Account", name: "account" }, kind === "tax" ? YEAR : TO, LANGUAGE, WAY];
