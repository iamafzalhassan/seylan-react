import type { PickItem } from "@/features/form/fields";
import type { MessageKey } from "@/i18n/message";

const CAUSE_NAMES = [["temple", "Village temple fund", "Buddhist temple"], ["kovil", "Kovil festival fund", "Hindu temple"], ["mosque", "Neighbourhood mosque", "Mosque"], ["church", "Parish church fund", "Church"], ["hospital", "Children’s ward fund", "Hospital care"], ["flood", "Flood relief fund", "Emergency help"], ["school", "School books fund", "Education"], ["animals", "Street animal shelter", "Animal care"]] as const satisfies readonly (readonly [id: string, name: MessageKey, text: MessageKey])[];

export const CAUSES: readonly PickItem[] = CAUSE_NAMES.map(([id, name, detail]) => ({ detail, icon: "heart", id, name }));
