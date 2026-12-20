import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "Verify" };
export default function Page() {
  return <ComingSoon eyebrow={"Verify"} title={"Verify a passport in your browser"} phase={"P8"} will={["Paste a lot code or JSON and recompute every hash."]} />;
}
