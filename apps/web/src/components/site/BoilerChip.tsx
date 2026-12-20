"use client";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Header chip. P0: static and honest ("Simulated"). P7 wires it to the live boiler stream. */
export function BoilerChip({ className }: { className?: string }) {
  return (
    <Link href="/live" role="status" title="Boiler signals are simulated until the rig is connected."
      className={cn("inline-flex h-8 items-center gap-1.5 rounded-sm border border-hairline-strong px-2.5 font-mono text-[12px] text-muted-foreground transition-colors hover:bg-surface-2", className)}>
      <span className="size-1.5 rounded-full bg-sim" aria-hidden />
      <span>BOILER-1</span>
      <span>Simulated</span>
    </Link>
  );
}
