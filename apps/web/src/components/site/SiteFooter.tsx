"use client";

/* eslint-disable react-hooks/set-state-in-effect -- reads viewport width and the resolved font once after mount */
import { useEffect, useState } from "react";
import HalftoneWordmarkFooter from "./HalftoneWordmark";
import { Mark } from "./Mark";

export const REPO = "https://github.com/Abhishek222983101/fuellens";
const COLS = [
  { title: "Product", links: [{ href: "/live", label: "Live" }, { href: "/lot/LOT-DEMO-0042", label: "Lots" }, { href: "/boiler", label: "Boiler" }, { href: "/advisor", label: "Advisor" }, { href: "/business", label: "Business" }] },
  { title: "Prove it", links: [{ href: "/proofs", label: "Proof wall" }, { href: "/verify", label: "Verify a passport" }, { href: "/model", label: "Model card" }, { href: "/status", label: "Live status" }, { href: "/roadmap", label: "Roadmap" }] },
  { title: "Build", links: [{ href: "/how/station", label: "The station and wiring" }, { href: "/how/fusion", label: "The fusion" }, { href: "/docs", label: "Docs and API" }, { href: REPO, label: "GitHub repo" }] },
  { title: "Event", links: [{ href: "https://www.naukri.com/campus/contests/innomax-national-innovation-challenge-2026-contest-event-40482", label: "Thermax Innomax 2.0" }, { href: "/roadmap", label: "Theme 5: AI & ML" }, { href: "/login", label: "Try a role" }] },
];

/** Canvas cannot resolve CSS variables, so the real font family is read once after mount. */
export function SiteFooter() {
  const [ff, setFf] = useState<string | null>(null);
  const [h, setH] = useState(700);
  useEffect(() => {
    const size = () => setH(window.innerWidth < 768 ? 900 : Math.round(360 + 0.26 * window.innerWidth));
    size();
    setFf(getComputedStyle(document.body).fontFamily);
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, []);
  if (!ff) return <div className="mt-auto" style={{ height: h }} aria-hidden />;
  return (
    <div className="mt-auto" style={{ ["--foreground" as string]: "#09090b" }}>
      <HalftoneWordmarkFooter
        wordmark="fuellens"
        label="FuelLens"
        meta="Know the fuel before it burns."
        status={
          <span className="inline-flex items-center gap-2">
            <Mark className="size-4 text-[#B45309]" />
            Prototype for Thermax Innomax 2.0. Simulated and demo data are always labelled.
          </span>
        }
        fontFamily={ff}
        monoFamily={ff}
        height={`${h}px`}
        crop={0}
        palette={{ background: "#f4f4f5", ink: "#B45309", warm: "#78350F" }}
        columns={COLS.map((c) => ({ title: c.title, links: c.links.map((l) => ({ label: l.label, href: l.href })) }))}
      />
    </div>
  );
}
