import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "Live" };
export default function Page() {
  return <ComingSoon eyebrow={"Live"} title={"Fuel Radar"} phase={"P7"} will={["A lot on the belt with the camera estimate (slate, dashed) and the boiler's confirmation (teal).", "Signed readings stream with sequence numbers and hashes.", "Station frames with quality-gate results."]} />;
}
