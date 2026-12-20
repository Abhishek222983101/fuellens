---
doc: components
status: 24 of 24 fetched on 20 Dec 2026; 5 integrated 21 Dec (Gauge, Data Stream, Milestone Timeline, Lens reveal, Comparison table), the rest not used
last_updated: 2026-12-20
---
# FuelLens components: 21st.dev plan
Rule (from `~/Documents/templates/21st-dev-components-PROMPT.md`): free sources first (shadcn, Radix, lucide), 21st only where it saves real time; every piece is raw material re-tokened to `DESIGN-SYSTEM.md` (no gradients, glows, heavy shadows; radius 10; lucide 18 px/1.5; focus ring `--signal`; 44 px targets); check at 390 and 1440 px. Library files live in `~/.cache/21st-library/<id>.md` (first line has author, source, date); each holds the component, a demo and notes, **not** its helper files, so "missing helpers" below means a small rewrite. **Licence: not shown by the CLI; check each source page before publishing; the published site must link back to each component's 21st.dev page** (attribution paragraph at the end). Retrieval log: 24 retrievals across acc1–acc10, acc12, acc13 (2 each), 20 Dec 2026; `21st-pool keys` now shows 0 left today; limits reset daily. No key value appears in any doc.

## 1. The 24 fetched this session
| id | Component | Author | Source (21st.dev/…) | Use in FuelLens | Route | Deps | Missing helpers → plan |
|---|---|---|---|---|---|---|---|
| 52878 | **Lens reveal** | xevrion | `@xevrion/components/xevrion-lens-reveal` | **Hero Lens** over a fuel photo | `/` | motion | none beyond shadcn `cn`; add keyboard spots, reduced-motion fallback, remove effects |
| 31523 | Image Comparison Slider | wensity | `@wensity/components/before-after-card` | camera frame vs segmentation overlay; before/after of camera correction | `/live`, `/lot` | clsx, framer-motion, tailwind-merge | none |
| 50438 | Gauge | xevrion | `@xevrion/components/xevrion-gauge` | moisture gauge with interval band | `/lot`, `/try` | motion | none; add interval arc |
| 43625 | Radial Progress | kanchanasw | `@kanchanasw/components/radial-progress` | conformal coverage ring, confidence | `/model` | (sketch helpers) | **missing** `useResolvedSeed`, `useSketchDefaults`, `useSketchTheme`, types → rewrite as a plain SVG ring (drop the hand-drawn "sketch" style) |
| 29403 | Sankey Diagram | bklitai | `@bklitai/components/sankey-chart` | fuel → steam, flue loss, moisture loss, H₂ loss, radiation, unburnt | `/boiler` | motion, @visx/sankey, @visx/event, @visx/responsive | **missing** sankey-link/node/tooltip helpers → rewrite small versions |
| 35038 | Sparkline | kuratlielia | `@kuratlielia/components/sparkline` | inline trends in stat tiles | everywhere | motion | **missing** motion-tokens + CSS module → recreate constants and CSS |
| 44279 | Spark Table | isaiahbjork | `@isaiahbjork/components/spark-table` | lots and boilers table with sparklines | `/live`, `/fleet` | none listed | **missing** `palette`, `random` utils → small rewrite (no random data) |
| 49945 | Range slider | xevrion | `@xevrion/components/xevrion-range-slider` | what-if moisture slider | `/boiler` | motion | none |
| 15585 | Bounding Box Citations | extend | `@extend/components/bounding-box-citations` | evidence regions on a passport image | `/passport` | @pierre/diffs, @hugeicons, glide-data-grid (heavy) | 69 KB document viewer: **extract only the bounding-box overlay**, rewrite as a single reduced file |
| 49218 | Heatmap Chart | noahgdev | `@noahgdev/components/dashboardcn-heatmap-chart` | calibration/error heat-map (moisture bin × fuel type) | `/model` | radix slot/tooltip, cva | none |
| 26827 | Comparison Table | mohammadshehadeh | `@mohammadshehadeh/components/comparison-02` | competitor matrix | `/business`, `/` | cva, radix slot, lucide | shadcn Badge/Button (free) |
| 40104 | Command Palette | adobe | `@adobe/components/tailwind-commandpalette` | quick jump / judge tour | header | radix popover, react-aria-components | **missing** Menu, Modal, SearchField → prefer shadcn `Command` (cmdk) and use this as a visual reference only |
| 26923 | Segmented Tabs | micka_design | `@micka_design/components/tabs-base` | Vision \| Boiler \| Fused view switch | `/lot` | framer-motion, @base-ui/react | **many missing utils** (springs, contexts) → rebuild with Radix Tabs + motion `layoutId` |
| 29502 | Milestone Timeline Feature | uiable | `@uiable/components/feature-24-milestone-timeline` | roadmap | `/roadmap` | framer-motion | none; self-contained |
| 27098 | ROI Pricing Calculator | diarmuradi | `@diarmuradi/components/pricing-12` | **ROI calculator** with our formula | `/business` | radix (slider, label, tooltip, dropdown), cva, lucide, motion | needs `fancy-button` + shadcn ui parts (free); replace its pricing maths with BUSINESS-CASE §2 |
| 28887 | Blueprint Tiers | arihantcodes | `@arihantcodes_1f7b8c4d/components/blueprint-tiers` | pricing tiers (hypotheses) | `/business` | lucide | **missing** `price-figure`, `types` → small |
| 18429 | Data Stream | educalvolpz | `@educalvolpz/components/data-stream` | live signed-readings stream | `/live` | none | none |
| 48094 | Notification Stack | emiralbayrak038 | `@emiralbayrak038/components/notification-stack` | advisor recommendations | `/advisor`, `/lot` | framer-motion, lucide | none |
| 27081 | Feature Tab Switcher | mohammadshehadeh | `@mohammadshehadeh/components/feature-11` | landing "three walls" with preview | `/` | radix tabs/avatar, cva, lucide | shadcn Avatar (free); drop avatars |
| 49751 | Calendar Heatmap | themeocean | `@themeocean/components/calendar-heatmap` | supplier delivered-moisture calendar | `/supplier` | none | none |
| 51551 | Forest plot line chart | organui | `@organui/components/organ-chart-line-forest-plot` | per-lot estimate with 90% interval vs oven truth | `/model`, `/lot` | recharts | none |
| 47455 | Scatter Marginal Histograms | paceui | `@paceui/components/tanstack-charts-scatter-marginal-histograms` | **parity plot** (oven-dry vs estimate) with marginals | `/model` | d3-scale, lucide, @tanstack/charts, @tanstack/react-charts | new/heavy deps: check size; fallback: visx/uPlot rewrite |
| 29815 | Vertical Titled Stepper | sean0205 | `@sean0205/components/c-stepper-15` | verify and correction steps | `/passport`, `/lot` | radix-ui, cva, lucide | none |
| 49263 | Donut Chart | noahgdev | `@noahgdev/components/dashboardcn-donut-chart` | fuel-mix donut (spare) | `/ccts` | recharts | none |

## 2. Already in the library from earlier projects (free to reuse; same `get` costs nothing)
| id | Component | Use here |
|---|---|---|
| 21515 | Number Ticker (shadcnspace) | live numbers (roll only when the value changes; needs `@number-flow/react`) |
| 25163 | Audit Log (corr) | passport event list |
| 23604 | Records Table (theshanelevine) | lots table, proofs wall |
| 35184 | QR Code (kevingirelli) | lot tag and passport QR (static, high contrast, EC level M, no reveal animation) |
| 769 | Stepper (originui) | how-it-works steps |
| 35029 | Scroll animated timeline | landing "Look → Listen → Fuse → Trust → Advise → Prove" |
| 44650 | Scroll Stacking Cards | landing: the six record types stacking into one passport |
| 34961 | Animated Beam Integration | landing/how: Station ↔ Boiler ↔ Fusion ↔ EDGE Live |
| 47826 | Upload Queue | `/try` photo upload |
| 6474 | iPhone Mockup | operator phone view |
| 29318 | Agent Activity (live desk) | advisor stream (re-token; no "agent" wording) |
| 48093 | Verification Steps | passport verify checklist |
| 47840 | KPI Stat Card | stat tiles |
| 521 | Status Badge | `DataTag` base |
| 39529 | Interactive Grid (balick) | hero background grid dots (optional, quiet) |

## 3. Free sources chosen instead (no retrieval spent)
shadcn/ui on Radix (Button, Input, Tabs, Accordion FAQ, Dialog/Sheet, Table, Sonner, Skeleton, Command) · lucide-react · `@number-flow/react` · `qrcode` · uPlot or Recharts (one chart library, decided in P3) · `d3-scale` · onnxruntime-web for `/try`.

## 4. Considered and rejected
| Need | Candidate | Why not |
|---|---|---|
| Hero | glow/HUD pieces, 3D globe templates | break anti-slop rules 1, 5, 16 |
| Map of India | Globe (27474), World Map (999) | wrong geography; draw a tile map |
| Pricing | Receipt Tiers (29978) | decoration; Blueprint Tiers fits the industrial tone |
| Charts | TanStack chart set beyond the parity plot | heavy, new dependency family |
| Footer | wordmark footers | Bunker's halftone wordmark already exists |

## 5. Integration procedure (per component, P2–P10)
1. Open the library file; read imports; note missing helpers. 2. Prefer a free alternative if the helper list is long. 3. Write a reduced single file in `components/` using our CSS variables; no new Tailwind or shadcn setup beyond what the app already has. 4. Re-token and remove effects. 5. Add reduced-motion and keyboard paths. 6. Check contrast with `21st-pool contrast`. 7. Screenshot at 390 and 1440 and compare. 8. Log id, name, author, source URL, what changed and the licence line in `04-DELIVERY/DECISIONS.md` and in the README attribution block.

## 6. Attribution block for the README (published sites must link back)
> UI building blocks adapted from 21st.dev community components: Lens reveal and Gauge and Range slider (xevrion), Image Comparison Slider (wensity), Sankey Diagram (bklitai), Sparkline (kuratlielia), Spark Table (isaiahbjork), Heatmap and Donut (noahgdev), Comparison Table and Feature Tab Switcher (mohammadshehadeh), Segmented Tabs (micka_design), Milestone Timeline (uiable), ROI Pricing Calculator (diarmuradi), Blueprint Tiers (arihantcodes), Data Stream (educalvolpz), Notification Stack (emiralbayrak038), Calendar Heatmap (themeocean), Forest plot (organui), Scatter with marginal histograms (paceui), Vertical Stepper (sean0205), Radial Progress (kanchanasw), Command Palette (adobe), Bounding Box Citations (extend). Each is re-styled and reduced for this project; links in `docs/03-SYSTEM/COMPONENTS-21ST.md`. Licences were not displayed by the 21st CLI; see each source page.

## 5. Integrated (21 Dec 2026)
| Component | Where | What we changed |
|---|---|---|
| Gauge (xevrion, 50438) | `/lot` fused moisture, `/try` result | demo removed; uses our tokens; threshold 40 % shows the word High |
| Data Stream (educalvolpz, 18429) | `/live` reading stream fed by `/api/stream` | scanlines, corner marks and fade animation removed (the animation tripped the contrast check); contrast raised |
| Milestone Timeline (uiable, 29502) | `/roadmap` path from here | rewritten as a data-driven list, our colours and type, `motion/react` instead of framer-motion |
Source files are in `apps/web/src/components/ui/x21/` with a link back to each 21st page in the first line. Not integrated (and why): Range Slider is two-thumb, our what-if needs one; Notification Stack is a random-notification demo; Calendar Heatmap, Lens reveal and the rest were skipped to keep the build small and fast. Licence is not shown by the CLI: see each source page before redistributing.
| Lens reveal (xevrion, 52878) | landing hero | demo removed; hidden layer is a darkened grid with the model readouts; keyboard and touch support kept |
| Comparison table (layout of 26827) | landing and `/business` | rebuilt with our tokens and icons; one shared data file |
