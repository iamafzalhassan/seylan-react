import preview from "../../.storybook/preview";
import { Button } from "./Button";
import { FormActions } from "./FormActions";

const meta = preview.meta({ args: { children: <Button look="primary">Continue</Button> }, component: FormActions, title: "Form/FormActions" });

export const Regular = meta.story({});

export const AtTheEnd = meta.story({ args: { align: "end" } });
