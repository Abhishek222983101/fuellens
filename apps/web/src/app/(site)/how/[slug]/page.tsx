import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "How it works" };
export default function Page() {
  return <ComingSoon eyebrow={"How it works"} title={"How one part of the system works"} phase={"P9"} will={["Station, fusion and passport flows with the claims each supports."]} />;
}
