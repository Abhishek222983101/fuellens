import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "Supplier" };
export default function Page() {
  return <ComingSoon eyebrow={"Supplier"} title={"Delivered quality, with evidence"} phase={"P8"} will={["Calendar of delivered moisture, claims against measured.", "A penalty calculator for a clause you type, and an evidence download."]} />;
}
