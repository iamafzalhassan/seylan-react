import { useBank } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import { RowFacts } from "@/features/form/RowFacts";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Halves, StackUp } from "@/ui/Layout";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";
import { TextLink } from "@/ui/TextLink";

export function ProfilePage() {
  const { t } = useTranslation();

  const { customer } = useBank();

  return <FeaturePage name="Profile">
    <StackUp>
      <Halves>
        <Panel>
          <h2>{t("Personal details")}</h2>
          <RowFacts rows={[{ isTyped: true, name: "Full name", value: customer }, { name: "NIC", value: ["Ends in {}", "123V"] }, { name: "Nationality", value: "Sri Lankan" }, { name: "Customer since", value: "2016" }]} />
        </Panel>
        <Panel>
          <h2>{t("Contact details")}</h2>
          <RowFacts rows={[{ name: "Email", value: "afzal@example.com" }, { name: "Mobile", value: "+94 77 000 0123" }, { name: "Address", value: "12 Sample Road" }, { name: "City", value: "Colombo" }, { name: "Home phone", value: "Not given" }, { name: "Office phone", value: "Not given" }, { name: "Branch", value: "Colombo" }]} />
        </Panel>
      </Halves>
      <Note>{t("To keep your account safe, these details can only be changed at a branch. Bring your NIC.")} <TextLink to="/services/messages">{t("Ask us a question")}</TextLink></Note>
    </StackUp>
  </FeaturePage>;
}
