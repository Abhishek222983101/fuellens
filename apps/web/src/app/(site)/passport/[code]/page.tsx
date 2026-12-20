import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "Passport" };
export default function Page() {
  return <ComingSoon eyebrow={"Passport"} title={"The history of one lot"} phase={"P8"} will={["Hash-chained events, a QR, and in-browser Verify.", "A tamper demo that names the broken event."]} />;
}
