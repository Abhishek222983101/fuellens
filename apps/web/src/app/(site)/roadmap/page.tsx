import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "Roadmap" };
export default function Page() {
  return <ComingSoon eyebrow={"Roadmap"} title={"Built. Simulated. On the rig. Future."} phase={"P9"} will={["Four columns with links to the vision."]} />;
}
