import { createServerFn } from "@tanstack/react-start";
import { getSql, type Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import {
  carryAmount,
  remainingBudget,
  txsForWeek,
  type FinanceBundle,
  type FinanceSettings,
  type MoneyTx,
  type MoneyWeek,
} from "./calc";
import { addDays, currentMonday, inWeek, jakartaToday, localInputToTimestamp } from "./dates";

type ActionResult = { ok: true } | { ok: false; message: string };

const EXPENSE = new Set(["makan", "transport", "kuliah", "jajan", "kos", "tabungan_tambahan"]);

type SettingsSql = {
  initial_income: number | string;
  weekly_budget: number | string;
  mandatory_savings: number | string;
  onboarded: boolean;
};

type WeekSql = {
  id: string;
  week_start: string;
  week_end: string;
  base_budget: number | string;
  carry_in: number | string;
  mandatory_allocated: number | string;
  status: string;
  carry_decision: string | null;
  carried_out: number | string;
};

type TxSql = {
  id: string;
  week_id: string;
  kind: string;
  category: string;
  amount: number | string;
  note: string;
  occurred_at: string;
};

function num(value: number | string): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? Math.round(n) : 0;
}

function asBool(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") return value === "t" || value === "true" || value === "1";
  return false;
}

function money(value: unknown, allowZero: boolean): number | null {
  if (typeof value !== "number" || !Number.isSafeInteger(value)) return null;
  if (value < 0 || value > 1_000_000_000_000) return null;
  if (value === 0 && !allowZero) return null;
  return value;
}

function mapSettings(row: SettingsSql): FinanceSettings {
  return {
    initialIncome: num(row.initial_income),
    weeklyBudget: num(row.weekly_budget),
    mandatorySavings: num(row.mandatory_savings),
    onboarded: asBool(row.onboarded),
  };
}

function mapWeek(row: WeekSql): MoneyWeek {
  return {
    id: row.id,
    weekStart: String(row.week_start).slice(0, 10),
    weekEnd: String(row.week_end).slice(0, 10),
    baseBudget: num(row.base_budget),
    carryIn: num(row.carry_in),
    mandatoryAllocated: num(row.mandatory_allocated),
    status: row.status === "closed" ? "closed" : "open",
    carryDecision: row.carry_decision === "carry" || row.carry_decision === "discard" ? row.carry_decision : null,
    carriedOut: num(row.carried_out),
  };
}

function mapTx(row: TxSql): MoneyTx {
  return {
    id: row.id,
    weekId: row.week_id,
    kind: row.kind === "income" ? "income" : "expense",
    category: row.category,
    amount: num(row.amount),
    note: row.note ?? "",
    occurredAt: row.occurred_at,
  };
}

async function readSettings(sql: Sql, userId: string): Promise<FinanceSettings> {
  await sql`
    insert into finance_settings (user_id)
    values (${userId})
    on conflict (user_id) do nothing
  `;
  const rows = await sql<SettingsSql>`
    select initial_income, weekly_budget, mandatory_savings, onboarded
    from finance_settings
    where user_id = ${userId}
  `;
  return mapSettings(rows[0]);
}

async function readWeeks(sql: Sql, userId: string): Promise<MoneyWeek[]> {
  const rows = await sql<WeekSql>`
    select id, week_start::text as week_start, week_end::text as week_end,
           base_budget, carry_in, mandatory_allocated, status, carry_decision, carried_out
    from finance_weeks
    where user_id = ${userId}
    order by week_start
  `;
  return rows.map(mapWeek);
}

async function readTxs(sql: Sql, userId: string): Promise<MoneyTx[]> {
  const rows = await sql<TxSql>`
    select id, week_id, kind, category, amount, note,
           to_char(occurred_at at time zone 'Asia/Jakarta', 'YYYY-MM-DD HH24:MI') as occurred_at
    from finance_transactions
    where user_id = ${userId}
    order by occurred_at desc, id desc
  `;
  return rows.map(mapTx);
}

async function createWeek(
  sql: Sql,
  userId: string,
  weekStart: string,
  baseBudget: number,
  carryIn: number,
  mandatory: number,
): Promise<void> {
  const id = crypto.randomUUID();
  const weekEnd = addDays(weekStart, 6);
  await sql`
    insert into finance_weeks (
      id, user_id, week_start, week_end, base_budget, carry_in, mandatory_allocated, status, carried_out
    ) values (
      ${id}, ${userId}, ${weekStart}, ${weekEnd}, ${baseBudget}, ${carryIn}, ${mandatory}, 'open', 0
    )
    on conflict (user_id, week_start) do nothing
  `;
}

/** Opens the next missing week. Never creates two open weeks and never reapplies an old carry. */
async function ensureOpenWeek(sql: Sql, userId: string, settings: FinanceSettings, monday: string): Promise<void> {
  if (!settings.onboarded) return;
  const weeks = await readWeeks(sql, userId);
  if (weeks.some((week) => week.status === "open")) return;
  const last = weeks[weeks.length - 1];
  if (last && last.status === "closed") {
    const nextStart = addDays(last.weekStart, 7);
    if (nextStart <= monday) {
      await createWeek(sql, userId, nextStart, settings.weeklyBudget, last.carriedOut, settings.mandatorySavings);
      return;
    }
  }
  await createWeek(sql, userId, monday, settings.weeklyBudget, 0, settings.mandatorySavings);
}

async function loadBundle(userId: string): Promise<FinanceBundle> {
  const sql = await getSql();
  const settings = await readSettings(sql, userId);
  const monday = currentMonday();
  await ensureOpenWeek(sql, userId, settings, monday);
  const [weeks, transactions] = await Promise.all([readWeeks(sql, userId), readTxs(sql, userId)]);
  return {
    settings,
    today: jakartaToday(),
    currentMonday: monday,
    weeks,
    transactions,
  };
}

function fail(message: string): { ok: false; message: string } {
  return { ok: false, message };
}

type TxDraft = {
  weekId: string;
  kind: "expense" | "income";
  category: string;
  amount: number;
  note: string;
  occurredLocal: string;
};

function parseDraft(input: unknown, requireWeek: boolean): TxDraft | { error: string } {
  if (!input || typeof input !== "object") return { error: "Data transaksi tidak lengkap." };
  const raw = input as Record<string, unknown>;
  const kind = raw.kind === "income" ? "income" : raw.kind === "expense" ? "expense" : null;
  if (!kind) return { error: "Jenis transaksi tidak dikenal." };
  const category = String(raw.category ?? "");
  if (kind === "income" && category !== "pemasukan") return { error: "Pemasukan memakai kategori pemasukan." };
  if (kind === "expense" && !EXPENSE.has(category)) return { error: "Kategori tidak dikenal." };
  if (kind === "expense" && category === "pemasukan") return { error: "Kategori tidak sesuai." };
  const amount = money(raw.amount, false);
  if (amount === null) return { error: "Nominal harus lebih dari nol." };
  const note = String(raw.note ?? "").trim().slice(0, 240);
  const occurredLocal = String(raw.occurredLocal ?? "");
  if (!localInputToTimestamp(occurredLocal)) return { error: "Tanggal atau jam tidak valid." };
  const weekId = String(raw.weekId ?? "");
  if (requireWeek && !weekId) return { error: "Periode minggu tidak ditemukan." };
  return { weekId, kind, category, amount, note, occurredLocal };
}

async function weekForUser(sql: Sql, userId: string, weekId: string): Promise<MoneyWeek | null> {
  const rows = await sql<WeekSql>`
    select id, week_start::text as week_start, week_end::text as week_end,
           base_budget, carry_in, mandatory_allocated, status, carry_decision, carried_out
    from finance_weeks
    where id = ${weekId} and user_id = ${userId}
  `;
  return rows[0] ? mapWeek(rows[0]) : null;
}

export const getFinance = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<FinanceBundle> => loadBundle(context.userId));

export const saveSettings = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => {
    if (!input || typeof input !== "object") throw new Error("Pengaturan tidak lengkap.");
    const raw = input as Record<string, unknown>;
    const initialIncome = money(raw.initialIncome, true);
    const weeklyBudget = money(raw.weeklyBudget, true);
    const mandatorySavings = money(raw.mandatorySavings, true);
    if (initialIncome === null || weeklyBudget === null || mandatorySavings === null) {
      throw new Error("Nominal tidak valid.");
    }
    return { initialIncome, weeklyBudget, mandatorySavings };
  })
  .handler(async ({ context, data }): Promise<ActionResult> => {
    const sql = await getSql();
    const before = await readSettings(sql, context.userId);
    await sql`
      update finance_settings
      set initial_income = ${data.initialIncome},
          weekly_budget = ${data.weeklyBudget},
          mandatory_savings = ${data.mandatorySavings},
          onboarded = true,
          updated_at = now()
      where user_id = ${context.userId}
    `;
    const monday = currentMonday();
    if (!before.onboarded) {
      await createWeek(sql, context.userId, monday, data.weeklyBudget, 0, data.mandatorySavings);
    } else {
      await sql`
        update finance_weeks
        set base_budget = ${data.weeklyBudget},
            mandatory_allocated = ${data.mandatorySavings}
        where user_id = ${context.userId}
          and status = 'open'
          and week_start = ${monday}
      `;
    }
    return { ok: true };
  });

export const addTransaction = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => input)
  .handler(async ({ context, data }): Promise<ActionResult> => {
    const draft = parseDraft(data, true);
    if ("error" in draft) return fail(draft.error);
    const sql = await getSql();
    const week = await weekForUser(sql, context.userId, draft.weekId);
    if (!week) return fail("Minggu tidak ditemukan.");
    if (week.status !== "open") return fail("Minggu ini sudah diarsip. Ubah lewat riwayat minggu tersebut.");
    const occurred = `${draft.occurredLocal.slice(0, 10)} ${draft.occurredLocal.slice(11, 16)}`;
    if (!inWeek(occurred, week.weekStart, week.weekEnd)) {
      return fail("Tanggal harus berada di dalam periode minggu yang sedang berjalan.");
    }
    const stamp = localInputToTimestamp(draft.occurredLocal);
    if (!stamp) return fail("Tanggal atau jam tidak valid.");
    await sql`
      insert into finance_transactions (
        id, user_id, week_id, kind, category, amount, note, occurred_at
      ) values (
        ${crypto.randomUUID()}, ${context.userId}, ${week.id}, ${draft.kind}, ${draft.category},
        ${draft.amount}, ${draft.note}, ${stamp}::timestamptz
      )
    `;
    return { ok: true };
  });

export const updateTransaction = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => input)
  .handler(async ({ context, data }): Promise<ActionResult> => {
    if (!data || typeof data !== "object") return fail("Data transaksi tidak lengkap.");
    const id = String((data as { id?: unknown }).id ?? "");
    const draft = parseDraft(data, false);
    if ("error" in draft) return fail(draft.error);
    if (!id) return fail("Transaksi tidak ditemukan.");
    const sql = await getSql();
    const existing = await sql<{ week_id: string }>`
      select week_id from finance_transactions
      where id = ${id} and user_id = ${context.userId}
    `;
    if (!existing[0]) return fail("Transaksi tidak ditemukan.");
    const week = await weekForUser(sql, context.userId, existing[0].week_id);
    if (!week) return fail("Minggu tidak ditemukan.");
    const occurred = `${draft.occurredLocal.slice(0, 10)} ${draft.occurredLocal.slice(11, 16)}`;
    if (!inWeek(occurred, week.weekStart, week.weekEnd)) {
      return fail("Tanggal harus tetap di dalam minggu transaksi ini.");
    }
    const stamp = localInputToTimestamp(draft.occurredLocal);
    if (!stamp) return fail("Tanggal atau jam tidak valid.");
    const updated = await sql`
      update finance_transactions
      set kind = ${draft.kind},
          category = ${draft.category},
          amount = ${draft.amount},
          note = ${draft.note},
          occurred_at = ${stamp}::timestamptz,
          updated_at = now()
      where id = ${id} and user_id = ${context.userId}
      returning id
    `;
    if (!updated[0]) return fail("Transaksi tidak ditemukan.");
    return { ok: true };
  });

export const deleteTransaction = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => {
    const id = String((input as { id?: unknown })?.id ?? "");
    if (!id) throw new Error("Transaksi tidak ditemukan.");
    return { id };
  })
  .handler(async ({ context, data }): Promise<ActionResult> => {
    const sql = await getSql();
    const removed = await sql`
      delete from finance_transactions
      where id = ${data.id} and user_id = ${context.userId}
      returning id
    `;
    if (!removed[0]) return fail("Transaksi tidak ditemukan.");
    return { ok: true };
  });

export const deleteAllTransactions = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<ActionResult> => {
    const sql = await getSql();
    await sql`delete from finance_transactions where user_id = ${context.userId}`;
    return { ok: true };
  });

export const resetFinance = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<ActionResult> => {
    const sql = await getSql();
    await sql`delete from finance_weeks where user_id = ${context.userId}`;
    await sql`
      update finance_settings
      set initial_income = 0,
          weekly_budget = 200000,
          mandatory_savings = 50000,
          onboarded = false,
          updated_at = now()
      where user_id = ${context.userId}
    `;
    return { ok: true };
  });

export const resolveCarry = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown): { decision: "carry" | "discard"; weekId: string } => {
    if (!input || typeof input !== "object") throw new Error("Pilihan tidak lengkap.");
    const raw = input as Record<string, unknown>;
    const decision = raw.decision === "carry" || raw.decision === "discard" ? raw.decision : null;
    const weekId = String(raw.weekId ?? "");
    if (!decision || !weekId) throw new Error("Pilihan tidak lengkap.");
    return { decision, weekId };
  })
  .handler(async ({ context, data }): Promise<ActionResult> => {
    const sql = await getSql();
    const week = await weekForUser(sql, context.userId, data.weekId);
    if (!week || week.status !== "open") return fail("Pilihan ini sudah disimpan.");
    const monday = currentMonday();
    if (week.weekStart >= monday) return fail("Minggu ini masih berjalan.");
    const txs = txsForWeek(await readTxs(sql, context.userId), week.id);
    const remaining = remainingBudget(week, txs);
    const applied = carryAmount(data.decision, remaining);
    const closed = await sql<{ id: string }>`
      update finance_weeks
      set status = 'closed',
          carry_decision = ${data.decision},
          carried_out = ${applied},
          closed_at = now()
      where id = ${week.id} and user_id = ${context.userId} and status = 'open'
      returning id
    `;
    if (!closed[0]) return fail("Pilihan ini sudah disimpan.");
    const settings = await readSettings(sql, context.userId);
    const nextStart = addDays(week.weekStart, 7);
    await createWeek(sql, context.userId, nextStart, settings.weeklyBudget, applied, settings.mandatorySavings);
    return { ok: true };
  });

function makeRecoveryCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  let raw = "";
  for (const byte of bytes) raw += alphabet[byte % alphabet.length];
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 10)}`;
}

export function normalizeRecoveryCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

async function passwordTools() {
  const mod = await import("better-auth/crypto");
  return mod;
}

export const ensureRecoveryCode = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ code: string | null }> => {
    const sql = await getSql();
    const accounts = await sql<{ id: string }>`
      select id from "account"
      where "userId" = ${context.userId} and "providerId" = 'credential'
      limit 1
    `;
    if (!accounts[0]) return { code: null };
    const code = makeRecoveryCode();
    const { hashPassword } = await passwordTools();
    const hash = await hashPassword(normalizeRecoveryCode(code));
    const inserted = await sql<{ user_id: string }>`
      insert into finance_recovery (user_id, code_hash)
      values (${context.userId}, ${hash})
      on conflict (user_id) do nothing
      returning user_id
    `;
    return { code: inserted[0] ? code : null };
  });

export const regenerateRecoveryCode = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ ok: true; code: string } | { ok: false; message: string }> => {
    const sql = await getSql();
    const accounts = await sql<{ id: string }>`
      select id from "account"
      where "userId" = ${context.userId} and "providerId" = 'credential'
      limit 1
    `;
    if (!accounts[0]) return fail("Akun Google atau X tidak memakai kode pemulihan.");
    const code = makeRecoveryCode();
    const { hashPassword } = await passwordTools();
    const hash = await hashPassword(normalizeRecoveryCode(code));
    await sql`
      insert into finance_recovery (user_id, code_hash)
      values (${context.userId}, ${hash})
      on conflict (user_id) do update
      set code_hash = excluded.code_hash, created_at = now()
    `;
    return { ok: true, code };
  });

export const resetPasswordWithCode = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!data || typeof data !== "object") return fail("Lengkapi email, kode pemulihan, dan kata sandi baru.");
    const raw = data as Record<string, unknown>;
    const email = String(raw.email ?? "").trim().toLowerCase();
    const code = normalizeRecoveryCode(String(raw.code ?? ""));
    const newPassword = String(raw.newPassword ?? "");
    if (!email.includes("@") || code.length < 8 || newPassword.length < 8) {
      return fail("Lengkapi email, kode pemulihan, dan kata sandi baru (minimal 8 karakter).");
    }
    const generic = "Email atau kode pemulihan tidak cocok.";
    const sql = await getSql();
    const users = await sql<{ id: string }>`
      select id from "user" where lower(email) = ${email} limit 1
    `;
    if (!users[0]) return fail(generic);
    const userId = users[0].id;
    const rows = await sql<{ code_hash: string }>`
      select code_hash from finance_recovery where user_id = ${userId}
    `;
    if (!rows[0]) return fail(generic);
    const { hashPassword, verifyPassword } = await passwordTools();
    const matches = await verifyPassword({ hash: rows[0].code_hash, password: code });
    if (!matches) return fail(generic);
    const hash = await hashPassword(newPassword);
    const updated = await sql`
      update "account"
      set "password" = ${hash}, "updatedAt" = now()
      where "userId" = ${userId} and "providerId" = 'credential'
      returning id
    `;
    if (!updated[0]) return fail("Akun ini tidak memakai kata sandi email.");
    await sql`delete from "session" where "userId" = ${userId}`;
    return { ok: true };
  });
