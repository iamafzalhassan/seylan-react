import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank } from "@/domain/bank";
import { updateSettings } from "@/domain/settings";
import { Flow } from "@/features/flow/Flow";
import { type Field, type FieldList, type NameOf, optionsOf, type Problems } from "@/features/form/fields";

const QUESTIONS = optionsOf(["What is your pet’s name?", "What was your first school?", "What town were you born in?", "What was your first job?", "Who was your favourite teacher?"]);

const FIRST: QuestionField = { kind: "select", label: "First question", name: "first", options: QUESTIONS };

const FIRST_ANSWER: QuestionField = { kind: "password", label: "Your answer", name: "firstAnswer" };

const SECOND: QuestionField = { kind: "select", label: "Second question", name: "second", options: QUESTIONS };

const SECOND_ANSWER: QuestionField = { kind: "password", label: "Your answer", name: "secondAnswer" };

type QuestionField = Field<NameOf<Values>>;

type Values = ReturnType<typeof createValues>;

export function QuestionsPage() {
  const { settings } = useBank();

  return <FeaturePage name="Security questions"><Flow again="Edit again" change={(bank, { first, second }) => updateSettings(bank, { questions: [first, second] })} check={check} getAction={() => "Save questions"} getFields={getFields} getResult={() => ({ text: "Your answers were not stored in this demo.", title: "Questions saved" })} hasReview={false} initial={createValues(settings.questions)} intro="We ask one of these when you sign in. Use made-up answers in this demo." needsCode /></FeaturePage>;
}

const check = (_: Bank, { first, second }: Values): Problems<NameOf<Values>> => ({ second: first && first === second ? ["Choose a different question."] : null });

const getFields = (): FieldList<NameOf<Values>> => [FIRST, FIRST_ANSWER, SECOND, SECOND_ANSWER];

const createValues = ([first = "", second = ""]: readonly string[]) => ({ first, firstAnswer: "", second, secondAnswer: "" });
