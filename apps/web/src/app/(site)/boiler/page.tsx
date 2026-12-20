import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "Boiler" };
export default function Page() {
  return <ComingSoon eyebrow={"Boiler"} title={"What does this moisture do to the boiler?"} phase={"P7"} will={["A moisture slider driving efficiency, energy per kg, slag risk and rupees per hour.", "A sankey of fuel energy into steam and losses.", "Numbers from the heat-loss method, checked against the reference table."]} />;
}
