import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "Lot" };
export default function Page() {
  return <ComingSoon eyebrow={"Lot"} title={"One lot, three views"} phase={"P6"} will={["Early, late and fused estimates on one timeline, with intervals.", "The camera correction and any oven sample.", "Advice with its reason, and the passport link."]} />;
}
