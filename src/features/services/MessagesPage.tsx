import { useState } from "react";

import { useBank, useChangeNow } from "@/api/queries";
import { FeaturePage } from "@/app/FeaturePage";
import type { Bank, Mail } from "@/domain/bank";
import { addDays, today } from "@/domain/day";
import { deleteMail, readMail, sendMail } from "@/domain/services";
import { InstantButton } from "@/features/actions/InstantButton";
import { Flow } from "@/features/flow/Flow";
import { type Field, type FieldList, type NameOf, optionsOf } from "@/features/form/fields";
import { RowFacts } from "@/features/form/RowFacts";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Button } from "@/ui/Button";
import { DatePicker } from "@/ui/DatePicker";
import { Dialog } from "@/ui/Dialog";
import { Empty } from "@/ui/Empty";
import { FormActions } from "@/ui/FormActions";
import { Pair, Split, StackUp } from "@/ui/Layout";
import { List, RowButton } from "@/ui/ListRow";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";
import { SectionSwitch } from "@/ui/SectionSwitch";

import styles from "./MessagesPage.module.css";

const DAYS_SHOWN = 30;

const BRANCH: MessageField = { hasBlank: false, kind: "select", label: "Send to", name: "branch", options: optionsOf(["My branch", "Card centre", "Loans team", "Internet banking support"]) };

const INITIAL = { branch: "My branch", reply: "Message here", subject: "", text: "" };

const REPLY: MessageField = { kind: "segment", label: "Reply to me by", name: "reply", options: optionsOf(["Message here", "Email", "Phone"]) };

const SECTIONS = { inbox: "Mailbox", write: "Write to us" } as const;

const SUBJECT: MessageField = { isWide: true, kind: "text", label: "Subject", name: "subject" };

const TEXT: MessageField = { hint: "Never include your password, PIN or one-time codes.", kind: "textarea", label: "Message", name: "text" };

type MessageField = Field<NameOf<Values>>;

type Values = typeof INITIAL;

interface MailDialogProps {
  readonly mail: Mail;
  readonly onClose: () => void;
}

interface MailRowProps {
  readonly mail: Mail;
  readonly onOpen: () => void;
}

export function MessagesPage() {
  const [section, setSection] = useState<keyof typeof SECTIONS>("inbox");

  return <FeaturePage name="Messages">
    <StackUp>
      <SectionSwitch label="Messages" names={SECTIONS} onChange={setSection} value={section} />
      {section === "inbox" ? <Mailbox /> : <WriteFlow />}
    </StackUp>
  </FeaturePage>;
}

function Mailbox() {
  const { t } = useTranslation();

  const [end, setEnd] = useState(today);
  const [openId, setOpenId] = useState("");
  const [start, setStart] = useState(() => addDays(today(), -DAYS_SHOWN));

  const { mail } = useBank();
  const changeNow = useChangeNow();

  const open = mail.find(({ id }) => id === openId);
  const shown = mail.filter(({ date }) => (!start || date >= start) && (!end || date <= end));

  const read = (id: string) => {
    changeNow((bank) => readMail(bank, id));
    setOpenId(id);
  };

  return <Panel>
    <div className={styles.dates}>
      <Pair>
        <DatePicker label={t("Start date")} onChange={setStart} value={start} />
        <DatePicker label={t("End date")} onChange={setEnd} value={end} />
      </Pair>
    </div>
    {shown.length ? <List>{shown.map((item) => <MailRow key={item.id} mail={item} onOpen={() => read(item.id)} />)}</List> : <Empty title={t("No messages in these dates")}>{t("Choose a wider range to see older messages.")}</Empty>}
    {open && <MailDialog mail={open} onClose={() => setOpenId("")} />}
  </Panel>;
}

function MailRow({ mail: { date, isFromBank, isUnread, subject, text }, onOpen }: MailRowProps) {
  const { showDay, t, tName } = useTranslation();

  const title = <>
    <strong>{tName(subject)}</strong>
    {isUnread && <span className="sr-only">{t("Unread")}</span>}
  </>;

  return <RowButton className={isUnread ? styles.unread : undefined} detail={<p className="truncate">{isFromBank ? t("From the bank. {}", tName(text)) : t("Sent by you. {}", text)}</p>} end={<span className="small muted">{showDay(date)}</span>} onClick={onOpen} title={title} />;
}

function MailDialog({ mail: { date, id, isFromBank, subject, text }, onClose }: MailDialogProps) {
  const { showDay, t, tName } = useTranslation();

  return <Dialog description={`${t(isFromBank ? "From the bank" : "Sent by you")}, ${showDay(date)}`} onClose={onClose} title={tName(subject)}>
    <p className={styles.text}>{tName(text)}</p>
    <FormActions align="end">
      <InstantButton change={(bank) => deleteMail(bank, id)} look="danger" message="Message deleted">{t("Delete")}</InstantButton>
      <Button onClick={onClose}>{t("Close")}</Button>
    </FormActions>
  </Dialog>;
}

function WriteFlow() {
  const { t } = useTranslation();

  return <Split>
    <Flow again="Write another" change={(bank, { subject, text }, day) => sendMail(bank, { subject, text }, day)} getAction={() => "Send message"} getFields={getFields} getResult={() => ({ text: "This is a demo, so nothing reached the bank. You’ll see your message in the mailbox.", title: "Message sent" })} hasReview={false} initial={INITIAL} />
    <Panel>
      <h2>{t("Other ways to reach us")}</h2>
      <RowFacts rows={[{ name: "Call centre", value: "011 2 00 88 88" }, { name: "Phone", value: "011 242 15 97" }, { name: "Email", value: "info@seylan.lk" }, { detail: "90 Galle Road, Colombo 3", name: "Head office", value: "Seylan Towers" }]} />
    </Panel>
  </Split>;
}

const getFields = (_: Bank, { reply }: Values): FieldList<NameOf<Values>> => [SUBJECT, BRANCH, REPLY, reply !== "Message here" && { content: <ReplyNote reply={reply} />, id: "reply", kind: "content" }, TEXT];

function ReplyNote({ reply }: { readonly reply: string }) {
  const { t } = useTranslation();

  return <Note>{reply === "Email" ? t("We’ll email {}.", "afzal@example.com") : t("We’ll call {}.", "+94 77 000 0123")}</Note>;
}
