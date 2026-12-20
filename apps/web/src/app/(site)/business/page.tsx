import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "Business" };
export default function Page() {
  return <ComingSoon eyebrow={"Business"} title={"Value per boiler, and what we would charge"} phase={"P9"} will={["The value stack with worked numbers and an ROI calculator.", "Pricing tiers marked as hypotheses; a competitor table that states where we lose."]} />;
}
