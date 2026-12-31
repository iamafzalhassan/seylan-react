import preview from "../../.storybook/preview";
import { Avatar } from "./Avatar";
import { Pick, PickList } from "./PickList";

const meta = preview.meta({ component: PickList, title: "Form/PickList" });

export const People = meta.story({ args: { children: ["Kasun Silva", "Amaya Fernando"].map((name) => <Pick key={name} detail="Seylan Bank •••• 0400" name="person" picture={<Avatar name={name} />} title={name} value={name} />) } });
