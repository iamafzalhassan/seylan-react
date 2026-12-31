import { FeaturePage } from "@/app/FeaturePage";
import { today } from "@/domain/day";
import { addRequest } from "@/domain/requests";
import { Flow } from "@/features/flow/Flow";
import { type FieldList, type NameOf, optionsOf } from "@/features/form/fields";

const WAYS = ["Email", "Post", "Collect at branch"] as const;

type Values = ReturnType<typeof createValues>;

export const StatementPage = () => <FeaturePage name="Request a statement"><Flow again="Request another" change={(bank, { end, start, way }, day) => addRequest(bank, { detail: `${start} to ${end}, ${way.toLowerCase()}`, type: "Card statement" }, day)} check={(_, { end, start }) => ({ end: start && end < start ? ["Choose a date after the start."] : null })} getAction={() => "Request statement"} getFields={getFields} getResult={() => ({ text: "You can follow it under Your requests.", title: "Statement requested" })} initial={createValues()} prefix="REQ" /></FeaturePage>;

const createValues = () => ({ end: today(), start: "", way: "Email" });

const getFields = (): FieldList<NameOf<Values>> => [{ kind: "date", label: "From", max: today(), name: "start" }, { kind: "date", label: "To", max: today(), name: "end" }, { kind: "segment", label: "Send it by", name: "way", options: optionsOf(WAYS) }];
