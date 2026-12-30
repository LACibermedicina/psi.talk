-- Edição saúde mental: escalas, plano de segurança, avaliação de risco, casos levados ao psi.talk e condutas registradas.
-- Todo o conteúdo (inclusive pontuações) fica cifrado em payload_enc; só o tipo e as datas ficam em claro.
create table if not exists psi_records (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references users(id),
  author_id uuid not null references users(id),
  kind text not null check (kind in ('escala','plano','risco','psitalk','conduta')),
  payload_enc text not null,
  created_at timestamptz not null default now()
);
create index if not exists psi_records_patient on psi_records(patient_id, kind, created_at desc);
