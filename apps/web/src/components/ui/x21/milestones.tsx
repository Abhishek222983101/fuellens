// Adapted from 21st.dev component 29502: https://21st.dev/@uiable/components/feature-24-milestone-timeline (layout and motion kept; colours, fonts and content are ours)
"use client";
import { motion, type Variants } from "motion/react";

const stagger: Variants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.15 } } };
const popIn: Variants = { hidden: { opacity: 0, scale: 0.96, y: 16 }, visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 110, damping: 16 } } };
export type Milestone = { tag: string; title: string; desc: string; state: "done" | "next" | "later" };
const dot = { done: "bg-confirmed", next: "bg-brand", later: "bg-hairline-strong" } as const;
const label = { done: "text-confirmed", next: "text-brand", later: "text-muted-foreground" } as const;

export function Milestones({ items }: { items: Milestone[] }) {
  return (
    <motion.ol initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={stagger} className="relative mx-auto max-w-3xl">
      <div aria-hidden className="absolute top-0 bottom-0 left-[15px] w-px bg-hairline-strong sm:left-1/2" />
      {items.map((m, i) => {
        const card = (
          <div className="rounded-xl border border-hairline bg-surface p-4 shadow-sm transition-shadow duration-200 group-hover:shadow-md">
            <span className={`mb-1 block font-mono text-[12px] font-medium uppercase tracking-wider ${label[m.state]}`}>{m.tag}</span>
            <h3 className="text-[17px] font-semibold leading-snug tracking-normal">{m.title}</h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{m.desc}</p>
          </div>
        );
        const left = i % 2 === 0;
        return (
          <motion.li key={m.title} variants={popIn} className="group relative mb-8 flex flex-col items-start sm:flex-row sm:items-center last:mb-0">
            <span aria-hidden className={`absolute left-[15px] top-1/2 z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-bg ${dot[m.state]} sm:left-1/2`} />
            <div className={`w-full pl-10 sm:w-[46%] sm:pl-0 ${left ? "sm:text-right" : "sm:invisible"}`}>{(left || false) && card}{!left && <div className="hidden sm:block" aria-hidden>{card}</div>}</div>
            <div className="hidden sm:block sm:w-[8%]" />
            <div className={`w-full pl-10 sm:w-[46%] sm:pl-0 ${left ? "hidden sm:block sm:invisible" : ""}`}>{!left && card}{left && <div aria-hidden>{card}</div>}</div>
          </motion.li>
        );
      })}
    </motion.ol>
  );
}
