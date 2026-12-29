-- Tables for the shop. Safe to run again: nothing here removes data.
create table if not exists products (
  slug text primary key,
  name text not null,
  brand text not null default '',
  type text not null,
  category text not null,
  price integer not null check (price >= 0),
  was integer,
  stock integer check (stock >= 0),          -- empty means nobody is counting
  tint text not null,
  colors jsonb not null,
  options jsonb,
  option_name text,
  condition text,
  keywords text,
  summary text not null default '',
  facts jsonb not null default '[]',
  specs jsonb not null default '[]',
  hidden boolean not null default false,
  place integer not null default 0,          -- smaller comes first in the shop
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists delivery (
  state text primary key,
  fee integer not null check (fee >= 0),
  days text not null
);

create table if not exists orders (
  id integer generated always as identity (start with 10001) primary key,
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'packed', 'sent', 'delivered', 'cancelled')),
  paid_at timestamptz,
  name text not null,
  phone text not null,
  email text not null,
  state text not null,
  city text not null,
  address text not null,
  landmark text not null default '',
  method text not null,
  lines jsonb not null,                      -- a copy of names and prices, so later changes don't alter old orders
  goods integer not null,
  delivery_fee integer not null,
  total integer not null,
  from_ip text                               -- a scrambled address, only used to stop floods of fake orders
);
create index if not exists orders_newest on orders (created_at desc);

-- Every photo uploaded through the dashboard, so ones nothing uses any more can be cleared out.
create table if not exists photos (
  src text primary key,
  created_at timestamptz not null default now()
);

create table if not exists admins (
  id integer generated always as identity primary key,
  email text not null unique,
  password text not null,                    -- scrypt, never the password itself
  created_at timestamptz not null default now()
);

create table if not exists admin_sessions (
  token text primary key,                    -- a hash of what the browser holds
  admin_id integer not null references admins (id) on delete cascade,
  expires_at timestamptz not null
);

create table if not exists login_failures (
  from_ip text not null,
  at timestamptz not null default now()
);

-- Supabase also offers these tables over a public web address. With row level security on
-- and no rules written, that address gives nothing away. The website connects directly instead.
alter table products enable row level security;
alter table delivery enable row level security;
alter table orders enable row level security;
alter table photos enable row level security;
alter table admins enable row level security;
alter table admin_sessions enable row level security;
alter table login_failures enable row level security;
