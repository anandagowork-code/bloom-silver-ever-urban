-- Per-account personal finance. Amounts are integer rupiah.
-- Weeks run Monday–Sunday (Asia/Jakarta). Carry-over is stored once on the
-- next week (`carry_in`) and on the closed week (`carried_out`).

create table if not exists finance_settings (
  user_id text primary key references "user" ("id") on delete cascade,
  initial_income bigint not null default 0,
  weekly_budget bigint not null default 200000,
  mandatory_savings bigint not null default 50000,
  onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint finance_settings_nonneg_chk check (
    initial_income >= 0 and weekly_budget >= 0 and mandatory_savings >= 0
  )
);

create table if not exists finance_weeks (
  id text primary key,
  user_id text not null references "user" ("id") on delete cascade,
  week_start date not null,
  week_end date not null,
  base_budget bigint not null,
  carry_in bigint not null default 0,
  mandatory_allocated bigint not null,
  status text not null default 'open',
  carry_decision text,
  carried_out bigint not null default 0,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, week_start),
  constraint finance_weeks_status_chk check (status in ('open', 'closed')),
  constraint finance_weeks_decision_chk check (
    carry_decision is null or carry_decision in ('carry', 'discard')
  ),
  constraint finance_weeks_budget_chk check (base_budget >= 0 and mandatory_allocated >= 0)
);

create index if not exists finance_weeks_user_idx on finance_weeks (user_id, week_start);

create table if not exists finance_transactions (
  id text primary key,
  user_id text not null references "user" ("id") on delete cascade,
  week_id text not null references finance_weeks (id) on delete cascade,
  kind text not null,
  category text not null,
  amount bigint not null,
  note text not null default '',
  occurred_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint finance_tx_amount_chk check (amount > 0),
  constraint finance_tx_kind_chk check (kind in ('expense', 'income')),
  constraint finance_tx_category_chk check (
    category in (
      'makan', 'transport', 'kuliah', 'jajan', 'kos', 'tabungan_tambahan', 'pemasukan'
    )
  )
);

create index if not exists finance_tx_user_idx on finance_transactions (user_id, occurred_at desc);
create index if not exists finance_tx_week_idx on finance_transactions (week_id);

create table if not exists finance_recovery (
  user_id text primary key references "user" ("id") on delete cascade,
  code_hash text not null,
  created_at timestamptz not null default now()
);
