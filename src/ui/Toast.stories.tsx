import preview from "../../.storybook/preview";
import { Button } from "./Button";
import { ToastProvider, useToast } from "./ToastProvider";

const meta = preview.meta({ component: ToastProvider, title: "Feedback/Toast" });

export const OnClick = meta.story({ render: () => <ToastProvider><ToastButton /></ToastProvider> });

function ToastButton() {
  const toast = useToast();

  return <Button onClick={() => toast("Receipt downloaded")}>Show message</Button>;
}
