import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "Model card" };
export default function Page() {
  return <ComingSoon eyebrow={"Model card"} title={"Models, data and how far to trust them"} phase={"P9"} will={["Model cards, ablation table, parity plot, coverage curve.", "Which parts run live and which are precomputed."]} />;
}
