import { useState } from "react";

import preview from "../../.storybook/preview";
import { DatePicker } from "./DatePicker";

const meta = preview.meta({ component: DatePicker, title: "Form/DatePicker" });

export const Empty = meta.story({ render: () => <LiveDate start="" /> });

export const Chosen = meta.story({ render: () => <LiveDate start="2027-01-15" /> });

export const Invalid = meta.story({ render: () => <LiveDate error="Choose a date from tomorrow onwards." start="" /> });

function LiveDate({ error, start }: { readonly error?: string; readonly start: string }) {
  const [value, setValue] = useState(start);

  return <DatePicker error={error ?? ""} label="Send on" min="2026-01-01" onChange={setValue} value={value} />;
}
