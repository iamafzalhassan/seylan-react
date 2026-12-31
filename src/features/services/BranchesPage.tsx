import { useState } from "react";

import { FeaturePage } from "@/app/FeaturePage";
import { useTranslation } from "@/i18n/LanguageProvider";
import { useEveryLanguage } from "@/i18n/useEveryLanguage";
import { classNames } from "@/lib/classNames";
import { IconAvatar } from "@/ui/Avatar";
import { buttonClass } from "@/ui/Button";
import { ButtonLink } from "@/ui/ButtonLink";
import { Empty } from "@/ui/Empty";
import { Actions, Pair, Split, StackUp } from "@/ui/Layout";
import { RowButton } from "@/ui/ListRow";
import { Note } from "@/ui/Note";
import { Panel } from "@/ui/Panel";
import { SelectField } from "@/ui/SelectField";
import { TextField } from "@/ui/TextField";

import { type Branch, BRANCHES, coastPath, pointOf } from "./branches";

import styles from "./BranchesPage.module.css";

const COAST_PATH = coastPath();

interface IslandProps {
  readonly branches: readonly Branch[];
  readonly onPick: (town: string) => void;
  readonly open: Branch | undefined;
}

interface PinProps {
  readonly isOpen: boolean;

  readonly name: string;

  readonly branch: Branch;
  readonly onPick: (town: string) => void;
}

export function BranchesPage() {
  const { t, tName } = useTranslation();

  const inEveryLanguage = useEveryLanguage();

  const [kind, setKind] = useState("");
  const [query, setQuery] = useState("");
  const [town, setTown] = useState("Colombo");

  const found = BRANCHES.filter((branch) => inEveryLanguage(branch.town).includes(query.trim().toLowerCase()) && branch.kind.includes(kind));
  const open = found.find((branch) => branch.town === town) ?? found[0];

  return <FeaturePage name="Branches and ATMs">
    <StackUp>
      <Split>
        <Panel>
          <search>
            <Pair>
              <TextField label={t("Town")} onChange={(event) => setQuery(event.target.value)} placeholder={t("Try “Kandy”")} type="search" value={query} />
              <SelectField label={t("Show")} onChange={(event) => setKind(event.target.value)} options={[{ label: t("Everything"), value: "" }, { label: t("Branches"), value: "Branch" }, { label: t("ATMs"), value: "ATM" }]} value={kind} />
            </Pair>
          </search>
          {found.length ? <div className={styles.places}>{found.map((branch) => <RowButton key={branch.town} className={styles.place} detail={tName(branch.kind)} isPicked={branch === open} onClick={() => setTown(branch.town)} picture={<IconAvatar icon="bank" />} title={tName(branch.town)} />)}</div> : <Empty title={t("No town matches that")}>{t("Check the spelling or try a nearby town.")}</Empty>}
        </Panel>
        <Panel>
          <Island branches={found} onPick={setTown} open={open} />
          <div aria-live="polite">{open && <Place branch={open} />}</div>
        </Panel>
      </Split>
      <Note>{t("A sample list for the design, and a simplified map. Use the bank’s own site to check real branches and opening hours.")}</Note>
    </StackUp>
  </FeaturePage>;
}

function Island({ branches, onPick, open }: IslandProps) {
  const { t, tName } = useTranslation();

  return <svg aria-label={t("Map of Sri Lanka")} className={styles.island} role="img" viewBox="0 0 370 660">
    <path className={styles.land} d={COAST_PATH} />
    {branches.map((branch) => <Pin key={branch.town} branch={branch} isOpen={branch === open} name={tName(branch.town)} onPick={onPick} />)}
  </svg>;
}

function Pin({ isOpen, name, branch: { latitude, longitude, town }, onPick }: PinProps) {
  const [x, y] = pointOf(latitude, longitude);

  return <circle className={classNames(styles.pin, isOpen && styles.open)} cx={x} cy={y} onClick={() => onPick(town)} r={isOpen ? 11 : 7}><title>{name}</title></circle>;
}

function Place({ branch: { kind, town } }: { readonly branch: Branch }) {
  const { t, tName } = useTranslation();

  return <div className="stack">
    <div>
      <h2>{tName(town)}</h2>
      <p className={styles.kind}>{tName(kind)}</p>
    </div>
    <Actions>
      <a className={buttonClass("secondary", "small")} href={`https://www.google.com/maps/search/${encodeURIComponent(`Seylan Bank ${town}`)}`} rel="noopener noreferrer" target="_blank">{t("Open in Maps")}</a>
      {kind !== "ATM" && <ButtonLink search={{ branch: town }} size="small" to="/services/visit">{t("Book a visit")}</ButtonLink>}
    </Actions>
  </div>;
}
