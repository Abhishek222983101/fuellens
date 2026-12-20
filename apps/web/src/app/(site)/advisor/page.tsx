import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "Advisor" };
export default function Page() {
  return <ComingSoon eyebrow={"Advisor"} title={"Advice, with its reasons. Never an order."} phase={"P7"} will={["Air and feed advice, a blend suggestion and a slag forecast.", "A safety shield that refuses unsafe setpoints and names the rule."]} />;
}
