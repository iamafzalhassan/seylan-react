import { FeaturePage } from "@/app/FeaturePage";
import type { Bank } from "@/domain/bank";
import { Flow } from "@/features/flow/Flow";
import type { Field, FieldList, NameOf, Problems } from "@/features/form/fields";
import type { Message } from "@/i18n/message";

import { PasswordRules } from "./PasswordRules";
import { isStrongPassword } from "./strongPassword";

const CURRENT: PasswordField = { isWide: true, kind: "password", label: "Current password", name: "current" };

const FRESH: PasswordField = { kind: "password", label: "New password", name: "fresh" };

const INITIAL = { current: "", fresh: "", repeat: "" };

const REPEAT: PasswordField = { kind: "password", label: "New password again", name: "repeat" };

type PasswordField = Field<NameOf<Values>>;

type Values = typeof INITIAL;

export const PasswordPage = () => <FeaturePage name="Password"><Flow again="Change it again" change={(bank) => bank} check={check} getAction={() => "Change password"} getFields={getFields} getResult={() => ({ text: "This was a demo. Nothing you typed was saved.", title: "Password changed" })} hasReview={false} initial={INITIAL} intro="Your password expires in 120 days. This is a demo, so don’t type a real password." needsCode /></FeaturePage>;

const check = (_: Bank, { current, fresh, repeat }: Values): Problems<NameOf<Values>> => ({ fresh: freshProblem(fresh, current), repeat: repeat === fresh ? null : ["The two passwords don’t match."] });

function freshProblem(fresh: string, current: string): Message | null {
  if (!isStrongPassword(fresh)) return ["Use 8 or more characters, with a capital, a small letter and a number."];
  return fresh === current ? ["Choose one you’re not using now."] : null;
}

const getFields = (_: Bank, { fresh }: Values): FieldList<NameOf<Values>> => [CURRENT, FRESH, REPEAT, { content: <PasswordRules password={fresh} />, id: "rules", kind: "content" }];
