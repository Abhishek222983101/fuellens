---
doc: project-overview
status: filled
last_updated: 2026-12-20
---
# FuelLens: project overview (for anyone new, 5 minutes)

## The problem in plain words
Indian factories make steam by burning farm waste: husks, straw, bagasse, shells, pellets. The fuel is wet one hour and dry the next. Moisture alone swings from about 10% to 50% (F-07). Nobody knows what is on the conveyor until the lab report arrives hours later, so the boiler is tuned for a fuel that is not there. Wet fuel carries about 30% less energy per kilo (F-09, our calculation), efficiency falls by roughly 6–8 points, and alkali-rich fuel slags and fouls the tubes (F-11). Suppliers also load good fuel on top of the truck, and there is no mechanism to verify what was delivered (F-12).

## What FuelLens does
1. **Looks first.** A camera and a scale on the feed conveyor estimate fuel type and moisture the moment a lot is loaded, with an honest interval.
2. **Listens to the flame.** A second model infers the same fuel state from the boiler's own signals (O2, steam, furnace temperature) after the fuel burns. This is published science; the weakness is the delay, about 20 minutes in the best-documented plant (F-20).
3. **Fuses them.** A delay-aware Bayesian filter combines the early camera estimate and the late boiler confirmation. When the boiler confirms, it quietly corrects the camera (the boiler becomes a free label), so the camera stays calibrated without oven trips.
4. **Advises, safely.** Slagging forecast, excess-air and feed advice, a "blend this wet lot with that dry lot" suggestion. Advice only; hard safety limits live outside the ML.
5. **Proves it.** Every lot gets a hash-chained Fuel Passport: image hash, estimate with interval, boiler confirmation, energy delivered, supplier. It exports the evidence India's carbon market asks for (F-16, F-17) and a supplier moisture-penalty report.

## Why Thermax cares
Thermax builds biomass boilers; its annual report highlights a first-of-its-kind boiler on 70% empty fruit bunches, a fuel that fouls and corrodes (F-03). EDGE Live models the *asset* (300+ connected units, 3–5% fuel saving, F-02). FuelLens models the *fuel*, the uncontrolled input, and feeds it into that stack. It is a module, not a rival.

## What is new, honestly
| Already published or sold | Our contribution |
|---|---|
| CNN moisture from wood-chip images (RMSE ≈ 5.9 pts, F-22) | Fusion with the boiler's response; the boiler recalibrates the camera |
| Fuel moisture soft sensor from boiler response (Kortela; Zemann EKF; Yield Dynamics sells it, F-18..F-21) | Delay-aware early + late fusion; calibrated uncertainty and abstention |
| Boiler digital twins, offline RL combustion control (F-24) | Conformal (ACI) intervals; shield outside the model; open evaluation protocol with oven-dry truth |
| NIR / X-ray online analysers (F-25) | A ₹-scale station that needs no certified head, plus the evidence ledger |

## What we build
- **Prototype (deployed on Vercel):** Fuel Twin simulator, vision model on public + own data, boiler-response model, fusion + conformal, Fuel Radar UI, Fuel Passport with browser verify, ROI and CCTS pages. Everything simulated is labelled.
- **Finale (Pune, March 2027):** the same software plus a table-top **Fuel Station** (camera box, load cell, moisture probe) and a **hot-water boiler emulator** that physically responds to the fuel's energy. No combustion, low voltage, under 100 °C.

## Numbers to remember
45,226 process boilers · 428 kTPH · 48% of capacity on biomass (F-05) · 490 carbon-market entities (F-16) · moisture 10–50% (F-07) · efficiency −7.6 pts from 20% to 40% moisture, rice-husk-like fuel (F-09) · 1% fuel saving on a 10 TPH boiler = ₹1.6–3.7 lakh/yr (F-10, derived).

## People and rules
Team of 3–5 students + 1 faculty mentor, same college (CONTEST-BRIEF §3). Names and roles: `[UNKNOWN]`, Q-01. Roles to fill: Platform/UI · ML + sim · Hardware/embedded · Data/pitch.
