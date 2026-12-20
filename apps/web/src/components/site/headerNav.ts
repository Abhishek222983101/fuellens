import { Camera, Waypoints, ShieldCheck, type LucideIcon } from "lucide-react";

export const HOW_NAV: { href: string; label: string; hint: string; icon: LucideIcon }[] = [
  { href: "/how/station", label: "The station", hint: "Camera, scale, quality gate, signed readings", icon: Camera },
  { href: "/how/fusion", label: "The fusion", hint: "Early camera + late boiler, calibrated intervals", icon: Waypoints },
  { href: "/how/passport", label: "The passport", hint: "A hash chain anyone can verify", icon: ShieldCheck },
];
export const TOP_NAV = [
  { href: "/live", label: "Live" },
  { href: "/lot/LOT-DEMO-0042", label: "Lots" },
  { href: "/boiler", label: "Boiler" },
  { href: "/advisor", label: "Advisor" },
  { href: "/proofs", label: "Proofs" },
];
export const MORE_NAV = [
  { href: "/business", label: "Business", hint: "ROI calculator, pricing hypotheses, competitors" },
  { href: "/ccts", label: "CCTS pack", hint: "Evidence for fuel and fossil displacement" },
  { href: "/supplier/SUP-03", label: "Supplier", hint: "Delivered quality and disputes" },
  { href: "/try", label: "Try a photo", hint: "Type and moisture with an interval" },
  { href: "/model", label: "Model card", hint: "Models, ablations, coverage" },
  { href: "/verify", label: "Verify a passport", hint: "Check a lot in your browser" },
  { href: "/roadmap", label: "Roadmap", hint: "Built, simulated, rig, future" },
  { href: "/status", label: "Status", hint: "Is it all alive right now" },
];
export const TOUR_HREF = "/live?tour=1";
