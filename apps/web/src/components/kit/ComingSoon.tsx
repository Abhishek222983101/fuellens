import { PageHeader, Section, DataTag } from "@/components/kit";

/** Honest placeholder for a planned route. It names the phase, what the page will show, and what is not built yet. */
export function ComingSoon({ eyebrow, title, phase, will, note }: { eyebrow: string; title: string; phase: string; will: string[]; note?: string }) {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title}>
        Planned for phase {phase} of the prototype build. Nothing on this page is live yet.
      </PageHeader>
      <Section>
        <div className="flex items-center gap-2 pb-4"><DataTag kind="future" /><span className="font-mono text-[12px] text-muted-foreground">phase {phase}</span></div>
        <ul className="max-w-2xl list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted-foreground">
          {will.map((x) => <li key={x}>{x}</li>)}
        </ul>
        {note ? <p className="mt-6 max-w-2xl text-[14px] text-muted-foreground">{note}</p> : null}
      </Section>
    </>
  );
}
