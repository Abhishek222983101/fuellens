---
doc: hardware
status: planned (prices ASSUMED until bought)
last_updated: 2026-12-20
---
# FuelLens rig: Fuel Station and hot-water boiler emulator
For the hardware teammate. Contest limits (microsite FAQ): Arduino/ESP32 and low-voltage sensors, mechanical/thermal/water/air setups, heating **below 100 °C**; **not allowed:** toxic gases, flammable liquids, high pressure, industrial catalysts, readymade kits, hazardous chemicals. **We do not burn anything.** Reused practice from CompostIQ: boot-safe outputs, interlock test sheet, calibration files, hard caps.

## 1. What we build
```
 ┌─────────── FUEL STATION ───────────┐             ┌────────── BOILER EMULATOR (HIL) ──────────┐
 │  USB camera (fixed 14–20 cm)       │             │  3 L reservoir ─ pump ─ plate HX ─┐       │
 │  ▼▼▼  diffuse LEDs + white card    │             │      ▲                            ▼       │
 │ ┌───────────────────────────────┐  │  lot code   │  24 V heater (PWM = fuel energy)  radiator│
 │ │ tray (20×20 cm) on load cell  │  │ ──────────► │      DS18B20/PT100 ×4 · flow · INA219  +fan│
 │ └───────────────────────────────┘  │             │  thermostat cut-off · e-stop · fuse       │
 │  Pi 5 (vision, sign, buffer)       │             │  ESP32 (PWM, safety, telemetry)           │
 │  ESP32 (HX711, probe, DS18B20)     │             └───────────────────────────────────────────┘
 └────────────────────────────────────┘     Flue-gas O₂ and stack channels are SIMULATED and labelled.
```
Time compression **1:60** so a 22-minute transport delay is 22 seconds on the table (SIMULATOR-SPEC §6).

## 2. Pin map
**Station ESP32 (DevKit WROOM-32)**
| Signal | GPIO | Notes |
|---|---|---|
| HX711 DT / SCK | 16 / 17 | 10 SPS, short twisted wires |
| DS18B20 bus (tray temperature, ambient) | 4 | 4.7 kΩ pull-up |
| Capacitive probe analog | 34 | ADC1 only (ADC2 conflicts with Wi-Fi) |
| LED dimmer PWM | 18 | via MOSFET; fixed duty during capture |
| Status LED / buzzer | 13 / 23 | |
**Emulator ESP32**
| Signal | GPIO | Notes |
|---|---|---|
| Heater MOSFET gate (PWM, 1 kHz) | 18 | logic-level MOSFET, 10 kΩ pull-down: **off at boot and reset** |
| Pump MOSFET gate | 19 | pull-down; flyback diode |
| Fan MOSFET gate | 25 | |
| Flow sensor pulse | 27 | interrupt |
| DS18B20 bus ×4 (inlet, outlet, reservoir, radiator) | 4 | one 1-Wire bus |
| INA219 SDA/SCL | 21/22 | heater current for the power log |
| E-stop sense | 26 | hardware e-stop also cuts heater supply; this pin only reports |
| Thermostat sense | 32 | mechanical cut-off at 70 °C in series with heater |
Strapping pins 0, 2, 12, 15 avoided for outputs.

## 3. Bill of materials (estimates until bought; Q-08)
| Group | Part | Qty | ≈ ₹ | Status |
|---|---|---|---|---|
| Station | Raspberry Pi 5 (4 GB) + 27 W PSU + active cooler + 32 GB microSD | 1 | 9,000 | ASSUMED |
| | USB 8 MP camera, fixed focus (IMX179 family, same sensor as the WoodChip-MC rig) | 1 | 2,500 | ASSUMED |
| | LED panels 12 V diffuse (2) + dimmer + white-balance card | 1 | 800 | ASSUMED |
| | Camera box: matte black foam board/ply, hood, tray guide | 1 | 1,200 | ASSUMED |
| | 10 kg load cell + HX711 | 1 | 450 | ASSUMED (HX711 listing ₹100–121) |
| | Capacitive moisture probes (2) | 2 | 150 | listing ₹39–67 each |
| | **Station subtotal** | | **≈ 14,100** | |
| Emulator | 24 V 150 W heating element + 24 V 10 A PSU + MOSFET module | 1 | 2,400 | ASSUMED |
| | 12 V diaphragm pump + tubing | 1 | 300 | ASSUMED |
| | Small brazed plate heat exchanger | 1 | 2,500 | ASSUMED |
| | Radiator + 12 V fan | 1 | 800 | ASSUMED |
| | 3 L reservoir, fittings, hose clamps | 1 | 600 | ASSUMED |
| | DS18B20 waterproof ×4 | 4 | 600 | listing ₹76–291 |
| | YF-S201 flow sensor | 1 | 250 | ASSUMED |
| | Thermostat cut-off 70 °C | 1 | 250 | ASSUMED |
| | **Emulator subtotal** | | **≈ 7,700** | |
| Control and misc | ESP32 DevKit ×2 | 2 | 1,448 | listing ₹724 |
| | INA219 | 1 | 150 | ASSUMED |
| | Fuse, e-stop, terminal blocks, glands, wire, enclosure, test weights | — | 1,900 | ASSUMED |
| | **Subtotal** | | **≈ 3,500** | |
| **Base total** | | | **≈ ₹25,300** | |
| Contingency 20% | | | ≈ 5,100 | |
| **With contingency** | | | **≈ ₹30,400** (cap ₹50,000) | |
Samples (husk, groundnut shell, pellets, sawdust, bagasse): ≈ ₹1,000. Oven: college lab. Recheck prices on robu.in / robodium / amazon.in before ordering (F listings dated 11 Dec 2026 for ESP32, HX711, DS18B20, moisture probe only).

## 4. Station geometry and capture protocol
Camera fixed 14–20 cm above the tray (WoodChip-MC used 14 cm and a closed box); LEDs diffuse at ~45° both sides, **fixed duty**; white card in one corner of every frame for colour/exposure normalisation; tray 20×20 cm, material depth ≤ 3 cm; **shuffle between shots** (8 images) so sub-surface material shows (MoistNet protocol, F-22). Quality gate (software): sharpness (variance of Laplacian), saturation fraction, tray occupancy, foreign object detector; reject and say why.

## 5. Ground truth protocol (the credibility of the project)
Reference: **IS 17655 / ISO 18134**. Oven at **105 ± 2 °C**, air changes 3–5/h, material in a layer ≤ 1 g/cm², dry to **constant mass (≤ 0.2% change over 60 min)**, weigh hot within 10–15 s with an identical empty reference tray (buoyancy correction) in the reference method; the simplified method (Part 2) skips the buoyancy correction and single determination. Test portion ≥ 300 g where the tray allows; otherwise state the deviation. Duplicate for 10% of trays; report the difference. Drying time should not exceed 24 h. Pre-test drying times per fuel.
**Making moisture levels:** oven-dry a batch first; to reach target wet-basis moisture `w` add water `W = M_dry·w/(1−w)`; seal in a bag for ≥ 2 h to equilibrate; image, weigh, then oven-dry a duplicate to verify. Record all in `data/own/<fuel>/<date>.csv`. Chemistry caveat: volatile extractives can evaporate at 105 °C and are ignored by the standard.

## 6. Firmware behaviour (summary)
- **Station ESP32:** read scale at 10 SPS (median of 5), probe and tray temperature every second; frame a reading when the scale is stable for 3 s; send over serial/MQTT/HTTP to the Pi; **no output exists except LED and buzzer.**
- **Emulator ESP32:** receives `heater_power(t)` from the twin at 1 Hz; ramp limit; **hard cap on duty and on water temperature (firmware 70 °C, thermostat 70 °C)**; pump runs only if the flow sensor sees flow within 3 s (dry-run protection); outputs default OFF at boot and on reset; telemetry every second; e-stop latches OFF.
- Both sign what they send (HMAC key in NVS, never in source or logs); sequence numbers strictly increase.

## 7. Safety and sample handling
| Topic | Rule |
|---|---|
| Electrical | ≤ 24 V DC on the rig; mains only in the sealed PSU brick; fuse on every supply; e-stop in series with the heater supply; drip loops and glands; the agent never wires mains, the hardware lead does |
| Thermal | water ≤ 70 °C (firmware + thermostat), nothing near 100 °C; no boiling; no pressure (open reservoir with vent) |
| Dust | dry husk/straw dust is a respiratory irritant and combustible in clouds: keep samples slightly damp or sealed, no grinding, use a dust mask, no ignition sources, wet-wipe cleaning, small quantities (≤ 500 g per tray) |
| Biomass at the venue | **Q-05:** ask Thermax whether dry biomass samples are acceptable; fallback: pelletised and pre-wetted samples in sealed trays, or printed/recorded lot images with the emulator driven by the twin |
| Oven | only in the college lab, supervised, never unattended overnight outside lab rules; trays labelled |
| Water + electronics | reservoir below electronics, splash guard, GFCI/RCD on the table supply |

## 8. Interlock and test sheet (film it; run before every demo)
| ID | Test | Expected |
|---|---|---|
| S-1 | Power on / reset | heater, pump, fan OFF; `boot` event |
| S-2 | Pull the flow sensor wire while pump runs | pump stops in ≤ 3 s, `fault: no_flow` |
| S-3 | Command 100% heater with reservoir at 68 °C | duty capped, then off at 70 °C, `over_temp` event |
| S-4 | Hold thermostat open | heater de-energised in hardware |
| S-5 | Press e-stop | heater and pump dead; latch; reset needed |
| S-6 | Send a replayed or altered station packet | ingest rejects, quarantine row |
| S-7 | Scale: 1 kg and 5 kg test weights | within ±1% |
| S-8 | Camera: dark frame, blurred frame, empty tray, foreign object | gate rejects with the right reason |
| S-9 | Pull network during a lot | readings buffered; ordered sync; no gap in the chain |

## 9. Calibration files (`data/calibration/`, with a photo each)
scale (offset, scale, max error) · camera (exposure, white balance, geometry, reprojection of the white card) · probe (raw ADC vs oven moisture, expect weak R²) · heater power (W vs duty by INA219 × voltage) · pump (ml/s) · flow sensor (pulses/L) · DS18B20 offsets (ice and boiling reference, as in CompostIQ).

## 10. Timeline
W1 order parts and borrow oven · W2 camera box and scale · W3 station capture + gate · W9–W10 emulator build and safety sheet · W11 integration with the twin · W12 rehearsal. Laptop + webcam + kitchen scale is the fallback station.
