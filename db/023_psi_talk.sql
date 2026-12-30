-- psi.talk: pacotes de créditos (mesmos valores do appet), pedidos pagos pelo Stripe, controle de acesso por médico.
alter table user_billing add column if not exists only_credits boolean not null default false;
create table if not exists credit_packs (id text primary key, name text not null, credits int not null check (credits > 0), amount_cents int not null check (amount_cents > 0), active boolean not null default true, sort int not null default 0);
insert into credit_packs(id,name,credits,amount_cents,sort) values ('p1','100 créditos',100,1990,1),('p2','330 créditos (300 + 30 bônus)',330,4990,2),('p3','920 créditos (800 + 120 bônus)',920,11990,3) on conflict do nothing;
create table if not exists credit_orders (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references users(id) on delete cascade, pack_id text not null references credit_packs(id),
  credits int not null, amount_cents int not null, status text not null default 'pendente' check (status in ('pendente','pago','cancelado')),
  session_id text unique, live boolean not null default false, created_at timestamptz not null default now(), paid_at timestamptz
);
create index if not exists credit_orders_user on credit_orders(user_id, created_at desc);
create table if not exists psi_access (user_id uuid primary key references users(id) on delete cascade, suspended boolean not null default false, reason text, by_user uuid references users(id) on delete set null, at timestamptz not null default now());
insert into credit_costs(feature,label,cost) values ('psi_audio','psi.talk: ditado por áudio',1),('psi_captura','psi.talk: organizar o relato',1),('psi_pensar','psi.talk: rascunho com segunda leitura',5) on conflict do nothing;
