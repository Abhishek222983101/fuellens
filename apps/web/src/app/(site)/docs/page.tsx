import type { Metadata } from "next";
import { ComingSoon } from "@/components/kit/ComingSoon";

export const metadata: Metadata = { title: "Docs" };
export default function Page() {
  return <ComingSoon eyebrow={"Docs"} title={"API, signature and roles"} phase={"P9"} will={["The signed ingest contract with a copy-paste curl."]} />;
}
