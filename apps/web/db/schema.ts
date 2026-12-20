/** Database schema (Neon Postgres). passport_events is append-only (trigger). One statement per entry (Neon HTTP driver runs one at a time). */
export const SCHEMA: string[] = [
  `create table if not exists plants (id text primary key, name text not null, data_tag text not null default 'demo')`,
  `create table if not exists suppliers (id text primary key, name text not null, data_tag text not null default 'demo')`,
  `create table if not exists stations (id text primary key, plant_id text references plants(id), kind text not null check (kind in ('real','sim','replay')), secret_enc text not null, secret_fp text not null, last_seq int not null default 0, created_at timestamptz default now())`,
  `create table if not exists lots (code text primary key, plant_id text references plants(id), supplier_id text references suppliers(id), net_kg numeric, stage text not null default 'received' check (stage in ('received','estimated','fed','confirmed','closed','quarantined')), data_tag text not null check (data_tag in ('live','sim','replay','demo','lab')), created_at timestamptz default now())`,
  `create table if not exists station_observations (id bigserial primary key, station_id text references stations(id), seq int not null, lot_code text references lots(code), ts timestamptz not null, weight_g numeric, image_hashes jsonb not null, unique (station_id, seq))`,
  `create table if not exists passport_events (id bigserial primary key, lot_code text not null references lots(code), seq int not null, type text not null, ts timestamptz not null, payload jsonb not null, prev_hash text not null, hash text not null, unique (lot_code, seq))`,
  `create table if not exists quarantine (id bigserial primary key, station_id text, reason text not null, raw_sha256 text not null, created_at timestamptz default now())`,
  `create table if not exists oven_samples (id bigserial primary key, lot_code text references lots(code), mass_wet_g numeric not null, mass_dry_g numeric not null, moisture_pct numeric generated always as (100 * (mass_wet_g - mass_dry_g) / mass_wet_g) stored, standard text not null default 'IS 17655', data_tag text not null default 'lab', created_at timestamptz default now())`,
  `create or replace function forbid_mutation() returns trigger as $$ begin raise exception 'passport_events is append-only'; end $$ language plpgsql`,
  `drop trigger if exists no_mutation on passport_events`,
  `create trigger no_mutation before update or delete on passport_events for each row execute function forbid_mutation()`,
];
