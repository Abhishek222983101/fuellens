// "How this page works" copy for every page. Read by components/guide/PageGuide.tsx (keyed by pathname).
export type Guide = { title: string; proves: string; steps: { click: string; see: string }[]; criteria: string[]; proofs: { label: string; href: string }[] };
const g = (title: string, proves: string, steps: [string, string][], criteria: string[], proofs: [string, string][]): Guide => ({ title, proves, steps: steps.map(([click, see]) => ({ click, see })), criteria, proofs: proofs.map(([label, href]) => ({ label, href })) });

export const GUIDES: Record<string, Guide> = {
  "/": g("FuelLens", "Fuel intelligence for biomass boilers: look first, listen to the flame, fuse both, prove every lot.", [["Press Start the judge tour", "Eight stops with a Next button at the bottom of each."], ["Move the lens over the fuel photo", "The model's output for that spot, as a range."], ["Open the Proof wall", "Every claim with a link that opens something real."]], ["Theme 5: AI & ML"], [["Proof wall", "/proofs"], ["Roadmap", "/roadmap"]]),
  "/live": g("Live", "A lot on the belt and the boiler's reaction. Slate is the camera, teal is the boiler's confirmation.", [["Watch the timeline for ten seconds", "The estimate band narrows when the boiler confirms."], ["Open a lot", "Early, late and fused estimates."]], ["Early + late fusion"], [["Lot", "/lot/LOT-DEMO-0042"]]),
  "/lot/*": g("A lot", "One lot, three views: the camera, the boiler, and both together.", [["Switch Vision, Boiler, Fused", "Each view with its interval and tag."], ["Find the correction marker", "How far the boiler moved the camera."]], ["Calibrated intervals"], [["Passport", "/passport/LOT-DEMO-0042"]]),
  "/boiler": g("Boiler what-if", "What a moisture swing does to efficiency, energy per kg, slag risk and rupees.", [["Drag the moisture slider", "Numbers follow the heat-loss method."]], ["BEE heat-loss method"], [["Model card", "/model"]]),
  "/advisor": g("Advisor", "Advice with its reasons; a safety shield sits outside every model.", [["Ask for an unsafe setpoint", "The shield refuses and names the rule."]], ["Advisory only"], [["Proofs", "/proofs"]]),
  "/supplier/*": g("Supplier", "Delivered quality by day, claims against measured, evidence for a dispute.", [["Open a bad day", "Lots, images, estimates, any oven sample."]], ["Evidence"], [["Passport", "/passport/LOT-DEMO-0042"]]),
  "/ccts": g("CCTS evidence pack", "Fuel streams, NCV with its method and uncertainty, fossil displacement. Evidence, not certification.", [["Pick a period", "The lots and totals behind each number."]], ["Evidence"], [["Passport", "/passport/LOT-DEMO-0042"]]),
  "/passport/*": g("A passport", "The full history of one lot, checkable in your browser.", [["Press Verify", "Events tick through and a seal stamps in."], ["Press Break the chain, then Verify", "The exact edited event is named."]], ["Tamper evidence"], [["Verify page", "/verify"]]),
  "/verify": g("Verify", "Recompute any passport's hashes yourself.", [["Type a lot code and press Verify", "A seal, or the exact event where it breaks."]], ["Tamper evidence"], [["Passport", "/passport/LOT-DEMO-0042"]]),
  "/try": g("Try a photo", "Type and moisture with an interval, computed in your browser.", [["Drop a photo", "A quality gate, then the estimate."]], ["Vision model"], [["Model card", "/model"]]),
  "/business": g("Business", "Value per boiler, price hypotheses and an honest competitor table.", [["Change the boiler size and fuel price", "The ROI recalculates."]], ["Business case"], [["Proofs", "/proofs"]]),
  "/proofs": g("Proofs", "Every claim with the honest state of its proof.", [["Filter by status", "Proven, simulated, in evaluation, future."], ["Open any chip", "A page, a test or a file."]], ["All claims"], [["Roadmap", "/roadmap"]]),
  "/roadmap": g("Roadmap", "What is built, simulated, on the rig, and future.", [["Read the four columns", "Nothing here is faked."]], [], [["Model card", "/model"]]),
  "/model": g("Model card", "Models, data, ablations and coverage, with which parts run live.", [["Read the banner", "It says what is simulated."]], ["Evaluation"], [["Proofs", "/proofs"]]),
  "/how/*": g("How it works", "One part of the system and the claims it supports.", [["Read the flow", "Steps from input to output."]], [], [["Proofs", "/proofs"]]),
  "/status": g("Status", "Is the database, the ingest and the simulator alive?", [["Look at the banner", "All systems running, or which parts are quiet."]], [], [["Live", "/live"]]),
  "/login": g("Try a role", "Five roles with different views; the server checks the role on every action.", [["Pick a role", "You land on that role's home."]], ["Role-based access"], [["Docs", "/docs"]]),
  "/docs": g("Docs", "The API, the signature, the roles.", [["Copy the curl", "Send a signed reading yourself."]], [], [["Live", "/live"]]),
};
export function guideFor(path: string): Guide | null {
  const clean = path.split("?")[0]!.replace(/\/$/, "") || "/";
  if (GUIDES[clean]) return GUIDES[clean]!;
  const parts = clean.split("/");
  for (let n = parts.length - 1; n > 0; n--) { const k = parts.slice(0, n).join("/") || "/"; if (GUIDES[k + "/*"]) return GUIDES[k + "/*"]!; }
  return null;
}
