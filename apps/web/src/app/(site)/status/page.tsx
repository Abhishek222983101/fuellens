import type { Metadata } from "next";
import { PageHeader, Section, DataTag } from "@/components/kit";

export const metadata: Metadata = { title: "Status" };
export default function Page() {
  const rows = [["Web app", "running", "live"], ["Database", "not connected yet (P1)", "future"], ["Ingest", "not built yet (P3)", "future"], ["Simulator", "not built yet (P2)", "future"]] as const;
  return (
    <>
      <PageHeader eyebrow="Status" title="What is running right now.">The shell is deployed. Everything else is listed honestly as not built.</PageHeader>
      <Section><ul className="divide-y divide-hairline rounded-lg border border-hairline bg-surface">{rows.map(([a, b, k]) => <li key={a} className="flex items-center justify-between gap-3 px-4 py-3 text-[15px]"><span>{a}</span><span className="flex items-center gap-3 text-muted-foreground">{b}<DataTag kind={k} /></span></li>)}</ul></Section>
    </>
  );
}
