import { useState } from "react";

import preview from "../../.storybook/preview";
import { AmountField } from "./AmountField";

const meta = preview.meta({ component: AmountField, title: "Form/AmountField" });

export const Empty = meta.story({ render: () => <LiveAmount isInvalid={false} /> });

export const Invalid = meta.story({ render: () => <LiveAmount isInvalid /> });

function LiveAmount({ isInvalid }: { readonly isInvalid: boolean }) {
  const [value, setValue] = useState("");

  return <AmountField isInvalid={isInvalid} label="Amount in rupees" name="amount" onChange={setValue} value={value} />;
}
