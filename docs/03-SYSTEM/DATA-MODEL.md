---
doc: data-model
status: filled
last_updated: 2026-12-20
---
# FuelLens: data model
Postgres. Prototype uses the core tables marked ● (plain SQL on the Neon HTTP driver, as in CompostIQ D-17, unless P1 picks an ORM). Full product adds the rest. **Rule:** `passport_events` is append-only (trigger blocks UPDATE/DELETE); estimates never overwrite truth; every row that is not real carries a `data_tag`.

## 1. Tables
| Table | Purpose | Key columns |
|---|---|---|
| ● `tenants`, `plants`, `boilers` | ownership | `boilers`: rated_tph, fuel_set, transport_delay_prior_s, safety_band JSON |
| ● `stations` | fuel stations (real, sim) | `kind` real/sim/replay, `last_seq`, `plant_id` |
| ● `station_secrets` | HMAC secret (AES-256-GCM under `UNIT_SECRET_KEY`) + fingerprint | never returned by any route |
| ● `suppliers`, `supplier_contracts` | who delivers; clause JSON (threshold, penalty %/pt) | `moisture_threshold`, `penalty_pct_per_pt` |
| ● `lots` | one fuel lot | `code`, supplier_id, declared_type, declared_moisture, gross/tare/net_kg, stage, `head_hash`, `data_tag` |
| ● `lot_images` | burst images | lot_id, idx, object_key, sha256, exposure, `quality` JSON (gate result) |
| ● `observations_early` | vision output per lot | model_version, type_probs JSON, w_med, w_lo, w_hi, ash_proxy, features_hash, abstained, reason |
| ● `boiler_signals` (hypertable if available) | 1 Hz boiler tags | boiler_id, ts, tag, value, quality, `data_tag` |
| ● `boiler_windows` | per-lot window summaries + hash | lot_id, t_from, t_to, regime_valid, features JSON, raw_sha256 |
| ● `estimates_late` | response branch per lot | model_version, w_mean, w_sd, tau_hat, regime, method (ekf/tcn/npe) |
| ● `estimates_fused` | the headline | lot_id, w_med/lo/hi, lhv_ar_med/lo/hi, alpha_beta_used, abstained, interval_level, `kind='estimate'` |
| ● `calibration_state` | camera correction over time | boiler_id/station_id, ts, alpha, beta, cov JSON, source (boiler/oven/reset), frozen bool |
| ● `oven_samples` | ground truth | lot_id, mass_wet_g, mass_dry_g, moisture_pct, standard, oven_c, hours, duplicate_of, operator, `data_tag='lab'` |
| ● `advisories` | what the advisor showed | boiler_id, kind (air/feed/blend/slag), payload JSON, reason, interval, model_version, shield_ok |
| ● `advisory_decisions` | accepted/rejected/ignored | advisory_id, user_id, decision, note |
| ● `passport_events` | **append-only chain** | lot_id, seq, type, payload JSON (canonical), prev_hash, hash, ts |
| ● `quarantine`, `anomalies` | rejected or odd inputs | reason, raw digest |
| ● `users` (demo roles) | role per demo user | role in operator/manager/procurement/auditor/admin |
| `models`, `evaluations` | registry and metrics | version, files, data hashes, metrics JSON |
| `ccts_packs` | generated packs | period, lot_ids, file hash |
| `tenants_access`, `audit_log` | full product | |

## 2. Core table sketches
```sql
create table lots (
  id bigserial primary key,
  code text unique not null,                -- LOT-<plant>-<yymmdd>-<seq>
  plant_id bigint not null, supplier_id bigint,
  declared_type text, declared_moisture_pct numeric,
  gross_kg numeric, tare_kg numeric, net_kg numeric generated always as (gross_kg - tare_kg) stored,
  stage text not null check (stage in ('received','estimated','fed','confirmed','closed','quarantined')),
  head_hash text, data_tag text not null check (data_tag in ('live','sim','replay','demo','lab')),
  created_at timestamptz default now()
);
create table passport_events (
  id bigserial primary key, lot_id bigint references lots(id),
  seq int not null, type text not null, payload jsonb not null,
  prev_hash text not null, hash text not null, ts timestamptz not null default now(),
  unique (lot_id, seq)
);
-- append-only
create function forbid_mutation() returns trigger as $$ begin raise exception 'passport_events is append-only'; end $$ language plpgsql;
create trigger no_update before update or delete on passport_events for each row execute function forbid_mutation();
```
(Final DDL is written in P1 after the Neon driver choice; tests: `db.test.ts` proves the trigger.)

## 3. Event types in the passport
`received` · `imaged` (hashes of images, gate result) · `estimated` (early, interval, model version) · `fed` (feed interval) · `boiler_window` (hash of the window) · `boiler_confirmed` (late estimate) · `fused` (headline estimate) · `calibrated` (α/β old→new, reason, frozen?) · `oven_sample` (truth) · `advisory` (what and why) · `decision` (operator) · `closed` (energy delivered, summary). Payloads are small; large artefacts are referenced by hash.

## 4. Canonicalisation and hashing (shared by server, browser and `tools/verify.mjs`)
1. Event object = `{lot, seq, type, ts, payload}` with all numbers as decimal strings fixed to documented precision (no floating drift).
2. Canonical JSON: UTF-8, keys sorted lexicographically at every level, no whitespace, no trailing zeros, ISO-8601 UTC timestamps with `Z`.
3. `hash_n = SHA-256( hex(prev_hash) ‖ 0x0A ‖ canonical(event_n) )`; genesis `prev_hash = 64 zeros` salted with the lot code.
4. The head hash is printed on the passport and as a QR on the lot tag.
5. Cross-implementation test vectors live in `tests/vectors/passport.json`; the TypeScript package and the Node script must agree byte for byte.

## 5. Data tags (shown with every number)
| Tag | Meaning | Colour/style |
|---|---|---|
| `live` | from a real station or tap | solid ink |
| `lab` | oven or lab measurement | solid ink + "Lab" chip |
| `estimate` | model output with interval | slate, dashed, "Estimate" tag |
| `fused` | boiler-confirmed estimate | teal, "Boiler-confirmed" tag |
| `sim` | produced by the Fuel Twin | grey chip "Simulated" |
| `replay` | recorded real data replayed | grey chip "Replay" |
| `demo` | seeded example content | grey chip "Demo" |

## 6. Retention and privacy (full product)
Images: 12 months by default, hashes forever; boiler signals: 24 months raw, summaries forever; per-tenant encryption keys; deletion on request except hashes needed to keep a chain verifiable (hashes contain no personal data).
