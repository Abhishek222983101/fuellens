import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "Proofs" };
export default function Page() {
  return <ComingSoon eyebrow={"Proofs"} title={"Every claim opens something real"} phase={"P9"} will={["A wall of claims with honest status: proven, simulated, in evaluation, future."]} />;
}
