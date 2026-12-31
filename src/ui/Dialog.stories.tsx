import preview from "../../.storybook/preview";
import { Button } from "./Button";
import { Dialog } from "./Dialog";
import { FormActions } from "./FormActions";

const meta = preview.meta({ args: { children: <FormActions align="end"><Button look="primary">Close</Button></FormActions>, description: "We’ve stopped this payment.", onClose: () => undefined, title: "This looks like a scam" }, component: Dialog, title: "Feedback/Dialog" });

export const Regular = meta.story({});

export const Busy = meta.story({ args: { isBusy: true } });
