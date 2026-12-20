/** The judge tour: order, and one sentence of what to look at on each page. */
export const TOUR = [
  { href: "/live", label: "Live", look: "A lot on the belt and the boiler's reaction. Slate is the camera, teal is the boiler's confirmation." },
  { href: "/lot/LOT-DEMO-0042", label: "Lot", look: "Early, late and fused estimates on one timeline, and the camera correction." },
  { href: "/boiler", label: "Boiler", look: "Drag the moisture slider: efficiency, energy per kg, slag risk and rupees move." },
  { href: "/advisor", label: "Advisor", look: "Advice with its reason. Ask for an unsafe setpoint and watch the shield refuse." },
  { href: "/passport/LOT-DEMO-0042", label: "Passport", look: "Press Verify. Then break the chain and see exactly where it breaks." },
  { href: "/supplier/SUP-03", label: "Supplier", look: "Delivered moisture by day, claims against measured, evidence for a dispute." },
  { href: "/business", label: "Business", look: "The ROI calculator, pricing hypotheses and an honest competitor table." },
  { href: "/proofs", label: "Proofs", look: "Every claim, with a link that opens something real." },
] as const;
export const TOUR_KEY = "fuellens.tour";
export const STEP_DONE = "fuellens:step-done";
