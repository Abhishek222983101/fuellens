"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { mutate } from "swr";
import { ArrowRight, Boxes, ClipboardCheck, Gauge, Leaf, Server } from "lucide-react";
import { toast } from "sonner";
import { DEMO_USERS, ROLE_LABEL, type Role } from "@/lib/session";
import { DataTag } from "@/components/kit";

const CARDS: { role: Role; icon: typeof Leaf; does: string; can: string[]; home: string }[] = [
  { role: "operator", icon: Leaf, does: "Runs the feed point and the boiler house, on a tablet.", can: ["See each lot's estimate and advice", "Log oven-dry samples", "Accept or reject advice"], home: "/live" },
  { role: "manager", icon: Gauge, does: "Owns the fuel bill and the monthly report.", can: ["See boilers, lots and savings", "Switch advisor modes", "Open the ROI and CCTS pages"], home: "/boiler" },
  { role: "procurement", icon: Boxes, does: "Buys fuel by the tonne and settles disputes.", can: ["Open supplier scorecards", "Download evidence for a dispute", "Try the penalty calculator"], home: "/supplier/SUP-03" },
  { role: "auditor", icon: ClipboardCheck, does: "Verifies the evidence (read-only).", can: ["Verify any passport", "Open evidence packs", "See methods and uncertainty"], home: "/ccts" },
  { role: "admin", icon: Server, does: "Provisions stations and models.", can: ["See every plant and station", "Read the proof wall", "Check service status"], home: "/status" },
];

export function RoleCards() {
  const router = useRouter();
  const [busy, setBusy] = useState<Role | null>(null);
  async function pick(role: Role, home: string) {
    setBusy(role);
    try {
      const r = await fetch("/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ role }) });
      if (!r.ok) throw new Error();
      await mutate("/api/auth/me");
      router.push(home);
      router.refresh();
    } catch {
      toast.error("Could not sign in. Try again.");
      setBusy(null);
    }
  }
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      {CARDS.map((c) => (
        <li key={c.role} className="flex">
          <button type="button" disabled={busy !== null} onClick={() => pick(c.role, c.home)}
            className="group flex w-full flex-col rounded-xl border border-hairline bg-surface p-5 text-left transition-[border-color,transform] duration-150 hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:scale-[0.99] disabled:opacity-60">
            <span className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-full border border-hairline-strong text-brand"><c.icon className="size-5" strokeWidth={1.5} aria-hidden /></span>
              <DataTag kind="demo" />
            </span>
            <span className="font-display mt-5 text-[28px] leading-none">{ROLE_LABEL[c.role]}</span>
            <span className="mt-1 font-mono text-[12.5px] text-muted-foreground">{DEMO_USERS[c.role].name}{DEMO_USERS[c.role].plant ? ` · ${DEMO_USERS[c.role].plant}` : ""}</span>
            <span className="mt-3 text-[15px] leading-6">{c.does}</span>
            <ul className="mt-3 space-y-1.5 text-[14px] text-muted-foreground">{c.can.map((x) => <li key={x} className="flex gap-2"><span className="mt-2.5 h-px w-2 shrink-0 bg-muted-foreground" aria-hidden />{x}</li>)}</ul>
            <span className="mt-5 inline-flex items-center gap-1.5 pt-2 text-[14px] font-medium text-brand">{busy === c.role ? "Signing in…" : "Continue"}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
          </button>
        </li>
      ))}
    </ul>
  );
}
