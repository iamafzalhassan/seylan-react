import preview from "../../.storybook/preview";
import { Fact, Facts } from "./Facts";
import { Money } from "./Money";

const meta = preview.meta({ component: Facts, title: "Display/Facts" });

export const Transfer = meta.story({ args: { children: [<Fact key="amount" name="Amount"><Money amount={2500} /></Fact>, <Fact key="to" detail="100200300400" name="To">Kasun Silva</Fact>] } });
