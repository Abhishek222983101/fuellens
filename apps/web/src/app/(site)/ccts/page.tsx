import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "CCTS pack" };
export default function Page() {
  return <ComingSoon eyebrow={"CCTS pack"} title={"Fuel evidence for the carbon market"} phase={"P8"} will={["Fuel streams with NCV, its method and its uncertainty.", "Biogenic and fossil split; evidence, not certification."]} />;
}
