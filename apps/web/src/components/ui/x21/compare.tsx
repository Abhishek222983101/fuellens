// Layout idea from 21st.dev component 26827 (comparison table, https://21st.dev/@mohammadshehadeh/components/comparison-02); rebuilt with our tokens and icons.
import { Check, Minus, X } from "lucide-react";
export type Cell = "yes" | "partial" | "no" | "na";
export type Row = { name: string; highlight?: boolean; cells: { v: Cell; note?: string }[] };
const icon = { yes: <Check className="size-4 text-good" aria-hidden />, partial: <Minus className="size-4 text-warn" aria-hidden />, no: <X className="size-4 text-muted-foreground" aria-hidden />, na: <Minus className="size-4 text-muted-foreground/60" aria-hidden /> };
const word = { yes: "Yes", partial: "Partly", no: "No", na: "Not applicable" };
export function CompareTable({ columns, rows }: { columns: string[]; rows: Row[] }) {
  return (
    <div tabIndex={0} role="region" aria-label="Comparison table" className="overflow-x-auto rounded-xl border border-hairline bg-surface">
      <table className="w-full min-w-[720px] text-left text-[14px]">
        <thead><tr className="border-b border-hairline bg-surface-2 text-muted-foreground"><th scope="col" className="px-4 py-3 font-medium">Product</th>{columns.map((c) => <th key={c} scope="col" className="px-3 py-3 font-medium">{c}</th>)}</tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.name} className={`border-b border-hairline last:border-0 ${r.highlight ? "bg-brand-soft" : ""}`}>
            <th scope="row" className={`px-4 py-3 text-left ${r.highlight ? "font-semibold" : "font-medium"}`}>{r.name}</th>
            {r.cells.map((c, i) => <td key={i} className="px-3 py-3"><span className="flex items-center gap-2">{icon[c.v]}<span className={c.v === "no" ? "text-muted-foreground" : ""}>{c.note ?? word[c.v]}</span></span></td>)}
          </tr>))}</tbody>
      </table>
    </div>
  );
}
