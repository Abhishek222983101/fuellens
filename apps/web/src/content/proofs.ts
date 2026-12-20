/** One row per claim. `status` is the honest state today. A row is "proven" only when a link below opens something that runs or is tested. */
export type Status = "proven" | "simulated" | "evaluation" | "future";
export type Proof = { id: string; area: "Vision" | "Boiler" | "Fusion" | "Advisor" | "Passport" | "Business" | "Platform"; claim: string; what: string; status: Status; links: { label: string; href: string }[]; note?: string };
const GH = "https://github.com/Abhishek222983101/fuellens/blob/main";

export const PROOFS: Proof[] = [
  { id: "H1", area: "Vision", claim: "Image-only moisture within 5 pts in-domain, 8 pts on an unseen source", what: "MobileNetV2 with conformal intervals, scored against oven-dry moisture.", status: "future", links: [{ label: "Evaluation plan", href: `${GH}/docs/04-DELIVERY/EVAL-PLAN.md` }], note: "Target. No result yet; this row turns green when the P4 report exists." },
  { id: "H2", area: "Fusion", claim: "Fusing camera and boiler beats the best single branch", what: "Delay-aware Gaussian fusion with boiler-only self-calibration.", status: "future", links: [{ label: "ML architecture", href: `${GH}/docs/03-SYSTEM/ML-ARCHITECTURE.md` }] },
  { id: "H3", area: "Fusion", claim: "90% intervals cover at least 88% of truths", what: "CQR plus adaptive conformal inference, two coverage ledgers.", status: "future", links: [{ label: "Evaluation plan", href: `${GH}/docs/04-DELIVERY/EVAL-PLAN.md` }] },
  { id: "H7", area: "Passport", claim: "Every single-byte edit to a passport is located at the exact event", what: "Hash chain, browser verify, independent script.", status: "future", links: [{ label: "Passport design", href: `${GH}/docs/03-SYSTEM/DATA-MODEL.md` }] },
  { id: "B1", area: "Business", claim: "A 1% fuel saving on a 10 TPH boiler is worth ₹1.6–3.7 lakh a year", what: "Derived from national steam use and published fuel prices; every input is listed.", status: "proven", links: [{ label: "Reference script", href: `${GH}/ml/reference/indirect_efficiency.py` }, { label: "Business case", href: `${GH}/docs/01-BUSINESS/BUSINESS-CASE.md` }], note: "A derived figure with stated assumptions, not a measurement." },
  { id: "P0", area: "Platform", claim: "The shell builds and deploys", what: "Next.js app on the Bunker shell with five demo roles.", status: "proven", links: [{ label: "Try a role", href: "/login" }, { label: "Status", href: "/status" }] },
];
