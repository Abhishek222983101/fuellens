import type { Row } from "@/components/ui/x21/compare";
export const MATRIX_COLUMNS = ["Fuel estimate before burn", "Fuel from boiler response", "Camera self-calibrates", "Calibrated intervals", "Evidence ledger"];
export const MATRIX_ROWS: Row[] = [
  { name: "Thermax EDGE Live", cells: [{ v: "no" }, { v: "partial" }, { v: "no" }, { v: "no" }, { v: "no" }] },
  { name: "Forbes Marshall EverSense", cells: [{ v: "no" }, { v: "no" }, { v: "no" }, { v: "no" }, { v: "no" }] },
  { name: "Yield Dynamics TC-APC", cells: [{ v: "no" }, { v: "yes" }, { v: "no" }, { v: "no" }, { v: "no" }] },
  { name: "NIR / X-ray analysers", cells: [{ v: "yes", note: "Yes (certified)" }, { v: "no" }, { v: "na" }, { v: "na" }, { v: "partial" }] },
  { name: "FuelLens (prototype)", highlight: true, cells: [{ v: "yes", note: "Yes (± interval)" }, { v: "yes", note: "Yes (simulated data)" }, { v: "yes" }, { v: "yes", note: "Model interval" }, { v: "yes" }] },
];
