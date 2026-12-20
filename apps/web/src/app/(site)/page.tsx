import { PageHeader, Section, DataTag } from "@/components/kit";
import Link from "next/link";

/** P0 placeholder. The Lens hero landing is built in P10 (docs/PROTOTYPE/PROTOTYPE-UI-MAP.md §5.1). */
export default function Home() {
  return (
    <>
      <PageHeader eyebrow="Thermax Innomax 2.0 · theme 5 · AI & ML" title="Know the fuel before it burns.">
        FuelLens estimates the moisture and energy of biomass fuel from a camera on the feed belt, confirms it from the boiler&apos;s own response, and gives every lot a passport anyone can verify.
      </PageHeader>
      <Section>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/login" className="inline-flex h-11 items-center rounded-md bg-brand px-5 text-[15px] font-medium text-brand-ink transition-colors hover:bg-brand-hover">Try a role</Link>
          <Link href="/status" className="inline-flex h-11 items-center rounded-md border border-hairline-strong px-5 text-[15px] transition-colors hover:bg-surface-2">Status</Link>
          <DataTag kind="future" />
        </div>
        <p className="mt-6 max-w-2xl text-[14px] text-muted-foreground">This is the prototype shell. The full landing page, the live pages and the models arrive phase by phase; each placeholder says which phase.</p>
      </Section>
    </>
  );
}
